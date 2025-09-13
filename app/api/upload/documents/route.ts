import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import { withRateLimit, withSecurity } from '@/lib/middleware';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const DOCUMENT_TYPES = {
  'academic-transcript': 'Academic Transcript',
  'income-certificate': 'Income Certificate',
  'caste-certificate': 'Caste Certificate',
  'bank-passbook': 'Bank Passbook',
  'aadhar-card': 'Aadhar Card',
  'pan-card': 'PAN Card',
  'photo': 'Passport Photo',
  'signature': 'Signature',
  'other': 'Other Document',
};

async function uploadToCloudinary(file: File, folder: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto',
        folder: `opengazex/${folder}`,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
        transformation: [
          { width: 2000, height: 2000, crop: 'limit' },
          { quality: 'auto:good', format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    // Convert file to buffer and upload
    file.arrayBuffer().then((buffer) => {
      stream.end(Buffer.from(buffer));
    }).catch(reject);
  });
}

function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size exceeds 10MB limit' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'File type not allowed' };
  }

  return { valid: true };
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'upload');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const applicationId = formData.get('applicationId') as string;
    const documentType = formData.get('documentType') as string;
    const uploadType = formData.get('uploadType') as string; // 'application', 'profile', 'general'

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    if (!uploadType) {
      return NextResponse.json(
        { error: 'Upload type is required' },
        { status: 400 }
      );
    }

    // Validate application exists if applicationId is provided
    let application = null;
    if (applicationId) {
      application = await prisma.scholarshipApplication.findFirst({
        where: {
          id: applicationId,
          applicantId: session.user.id, // Ensure user owns the application
        },
      });

      if (!application) {
        return NextResponse.json(
          { error: 'Application not found or access denied' },
          { status: 404 }
        );
      }
    }

    const uploadResults = [];
    const errors = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validate each file
      const validation = validateFile(file);
      if (!validation.valid) {
        errors.push({
          fileName: file.name,
          error: validation.error,
        });
        continue;
      }

      try {
        // Determine upload folder based on upload type and user
        const folder = `${uploadType}/${session.user.id}`;
        
        // Upload to Cloudinary
        const cloudinaryResult = await uploadToCloudinary(file, folder);

        // Create file record in database
        let fileRecord;
        
        if (uploadType === 'application' && application) {
          // Create application document record
          fileRecord = await prisma.applicationDocument.create({
            data: {
              fileName: cloudinaryResult.public_id,
              originalName: file.name,
              fileType: file.type,
              fileSize: file.size,
              filePath: cloudinaryResult.secure_url,
              cloudinaryId: cloudinaryResult.public_id,
              documentType: documentType || 'other',
              status: 'UPLOADED',
              applicationId: application.id,
              uploadedBy: session.user.id,
            },
          });
        } else {
          // Create general file upload record
          fileRecord = await prisma.fileUpload.create({
            data: {
              fileName: cloudinaryResult.public_id,
              originalName: file.name,
              fileType: file.type,
              fileSize: file.size,
              filePath: cloudinaryResult.secure_url,
              cloudinaryId: cloudinaryResult.public_id,
              uploadType: uploadType as any,
              status: 'ACTIVE',
              uploadedBy: session.user.id,
            },
          });
        }

        uploadResults.push({
          id: fileRecord.id,
          fileName: fileRecord.fileName,
          originalName: fileRecord.originalName,
          fileType: fileRecord.fileType,
          fileSize: fileRecord.fileSize,
          filePath: fileRecord.filePath,
          documentType: documentType,
          uploadedAt: fileRecord.uploadedAt || fileRecord.createdAt,
          cloudinaryUrl: cloudinaryResult.secure_url,
          thumbnailUrl: cloudinaryResult.secure_url.replace('/upload/', '/upload/c_thumb,w_200,h_200/'),
        });

        // Create audit log
        await prisma.auditLog.create({
          data: {
            action: 'CREATE',
            entityType: uploadType === 'application' ? 'ApplicationDocument' : 'FileUpload',
            entityId: fileRecord.id,
            userId: session.user.id,
            newValues: {
              fileName: fileRecord.fileName,
              originalName: fileRecord.originalName,
              fileType: fileRecord.fileType,
              uploadType,
              documentType,
            },
            ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
            userAgent: req.headers.get('user-agent') || '',
          },
        });

      } catch (uploadError) {
        console.error('Upload error for file:', file.name, uploadError);
        errors.push({
          fileName: file.name,
          error: 'Upload failed',
        });
      }
    }

    // Update application status if documents were uploaded
    if (application && uploadResults.length > 0) {
      await prisma.scholarshipApplication.update({
        where: { id: application.id },
        data: {
          updatedAt: new Date(),
        },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          title: 'Documents Uploaded',
          message: `${uploadResults.length} document(s) uploaded to your scholarship application.`,
          type: 'DOCUMENT_UPLOADED',
          priority: 'MEDIUM',
          userId: session.user.id,
          data: {
            applicationId: application.id,
            documentsCount: uploadResults.length,
            documentType,
          },
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      files: uploadResults,
      errors: errors.length > 0 ? errors : undefined,
      message: `${uploadResults.length} file(s) uploaded successfully${errors.length > 0 ? ` with ${errors.length} error(s)` : ''}`,
    });

    return withSecurity(response);
  } catch (error) {
    console.error('File upload error:', error);
    
    const response = NextResponse.json(
      { error: 'File upload failed' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}

export async function GET(req: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'api');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const applicationId = searchParams.get('applicationId');
    const uploadType = searchParams.get('uploadType');

    if (!applicationId && !uploadType) {
      return NextResponse.json(
        { error: 'Either applicationId or uploadType is required' },
        { status: 400 }
      );
    }

    let files = [];

    if (applicationId) {
      // Get application documents
      const application = await prisma.scholarshipApplication.findFirst({
        where: {
          id: applicationId,
          applicantId: session.user.id,
        },
      });

      if (!application) {
        return NextResponse.json(
          { error: 'Application not found or access denied' },
          { status: 404 }
        );
      }

      files = await prisma.applicationDocument.findMany({
        where: {
          applicationId,
          status: 'UPLOADED',
        },
        orderBy: {
          uploadedAt: 'desc',
        },
      });
    } else if (uploadType) {
      // Get general file uploads
      files = await prisma.fileUpload.findMany({
        where: {
          uploadedBy: session.user.id,
          uploadType: uploadType as any,
          status: 'ACTIVE',
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      files: files.map(file => ({
        id: file.id,
        fileName: file.fileName,
        originalName: file.originalName,
        fileType: file.fileType,
        fileSize: file.fileSize,
        filePath: file.filePath,
        documentType: (file as any).documentType,
        uploadedAt: (file as any).uploadedAt || file.createdAt,
        status: file.status,
        thumbnailUrl: file.filePath?.replace('/upload/', '/upload/c_thumb,w_200,h_200/'),
      })),
      documentTypes: DOCUMENT_TYPES,
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error fetching files:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}