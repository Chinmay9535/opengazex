import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import { withRateLimit, withSecurity } from '@/lib/middleware';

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
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
    const status = searchParams.get('status');
    const institutionId = searchParams.get('institutionId');
    const departmentId = searchParams.get('departmentId');
    const fundId = searchParams.get('fundId');
    const academicYear = searchParams.get('academicYear');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    const skip = (page - 1) * limit;

    // Build where clause based on user role
    const where: any = {};

    if (session.user.role === 'STUDENT') {
      // Students can only see their own applications
      where.applicantId = session.user.id;
    } else if (session.user.role === 'COLLEGE_ADMIN' && session.user.institutionId) {
      // College admins can see applications for their institution
      where.institutionId = session.user.institutionId;
    } else if (session.user.role === 'DEPARTMENT_HEAD' && session.user.departmentId) {
      // Department heads can see applications for their department
      where.departmentId = session.user.departmentId;
    } else if (!['SUPER_ADMIN', 'AUDITOR'].includes(session.user.role)) {
      // Other roles can't access applications unless specified above
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Apply filters
    if (status) where.status = status;
    if (institutionId) where.institutionId = institutionId;
    if (departmentId) where.departmentId = departmentId;
    if (fundId) where.fundId = fundId;
    if (academicYear) where.academicYear = academicYear;

    // Get applications with related data
    const [applications, totalCount] = await Promise.all([
      prisma.scholarshipApplication.findMany({
        where,
        include: {
          applicant: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          institution: {
            select: {
              id: true,
              name: true,
              code: true,
              logo: true,
            },
          },
          department: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          fund: {
            select: {
              id: true,
              name: true,
              targetAmount: true,
              raisedAmount: true,
            },
          },
          documents: {
            select: {
              id: true,
              fileName: true,
              fileType: true,
              uploadedAt: true,
              status: true,
            },
          },
          reviews: {
            include: {
              reviewer: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      prisma.scholarshipApplication.count({ where }),
    ]);

    // Calculate statistics
    const stats = await prisma.scholarshipApplication.groupBy({
      by: ['status'],
      where,
      _count: {
        id: true,
      },
    });

    const statusStats = stats.reduce((acc, stat) => {
      acc[stat.status] = stat._count.id;
      return acc;
    }, {} as Record<string, number>);

    const response = NextResponse.json({
      applications,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page * limit < totalCount,
        hasPrev: page > 1,
      },
      statistics: {
        statusBreakdown: statusStats,
        totalApplications: totalCount,
      },
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error fetching scholarship applications:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to fetch scholarship applications' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'application');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'STUDENT') {
      return NextResponse.json(
        { error: 'Authentication required or insufficient permissions' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      institutionId,
      departmentId,
      fundId,
      course,
      academicYear,
      gpa,
      familyIncome,
      reason,
      expectedAmount,
      personalDetails,
      academicDetails,
      financialDetails,
      documentsData,
    } = body;

    // Validate required fields
    if (!institutionId || !departmentId || !fundId || !course || !academicYear) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify institution exists
    const institution = await prisma.institution.findUnique({
      where: { id: institutionId },
    });

    if (!institution || institution.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Institution not found or not active' },
        { status: 404 }
      );
    }

    // Verify department belongs to institution
    const department = await prisma.department.findFirst({
      where: {
        id: departmentId,
        institutionId,
      },
    });

    if (!department) {
      return NextResponse.json(
        { error: 'Department not found or does not belong to institution' },
        { status: 404 }
      );
    }

    // Verify fund exists and is active
    const fund = await prisma.fund.findFirst({
      where: {
        id: fundId,
        institutionId,
        status: 'ACTIVE',
        purpose: { contains: 'scholarship' }, // Ensure it's a scholarship fund
      },
    });

    if (!fund) {
      return NextResponse.json(
        { error: 'Scholarship fund not found or not active' },
        { status: 404 }
      );
    }

    // Check if user already has a pending/approved application for this fund in the current academic year
    const existingApplication = await prisma.scholarshipApplication.findFirst({
      where: {
        applicantId: session.user.id,
        fundId,
        academicYear,
        status: { in: ['PENDING', 'UNDER_REVIEW', 'APPROVED'] },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'You already have an active application for this scholarship' },
        { status: 400 }
      );
    }

    // Generate application number
    const applicationNumber = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create scholarship application
    const application = await prisma.scholarshipApplication.create({
      data: {
        applicationNumber,
        course,
        academicYear,
        gpa: gpa ? parseFloat(gpa) : null,
        familyIncome: familyIncome ? parseFloat(familyIncome) : null,
        reason: reason || null,
        expectedAmount: expectedAmount ? parseFloat(expectedAmount) : null,
        status: 'DRAFT',
        personalDetails: personalDetails || {},
        academicDetails: academicDetails || {},
        financialDetails: financialDetails || {},
        applicantId: session.user.id,
        institutionId,
        departmentId,
        fundId,
      },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            logo: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        fund: {
          select: {
            id: true,
            name: true,
            purpose: true,
          },
        },
      },
    });

    // Create document records if provided
    if (documentsData && Array.isArray(documentsData)) {
      const documentPromises = documentsData.map((doc: any) =>
        prisma.applicationDocument.create({
          data: {
            fileName: doc.fileName,
            originalName: doc.originalName,
            fileType: doc.fileType,
            fileSize: doc.fileSize,
            filePath: doc.filePath,
            documentType: doc.documentType,
            status: 'UPLOADED',
            applicationId: application.id,
            uploadedBy: session.user.id,
          },
        })
      );

      await Promise.all(documentPromises);
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'ScholarshipApplication',
        entityId: application.id,
        userId: session.user.id,
        newValues: {
          applicationNumber: application.applicationNumber,
          institutionId,
          departmentId,
          fundId,
          status: 'DRAFT',
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
      },
    });

    // Create notification for student
    await prisma.notification.create({
      data: {
        title: 'Scholarship Application Created',
        message: `Your scholarship application for "${fund.name}" has been created successfully.`,
        type: 'APPLICATION_CREATED',
        priority: 'MEDIUM',
        userId: session.user.id,
        data: {
          applicationId: application.id,
          applicationNumber: application.applicationNumber,
          fundId,
          fundName: fund.name,
        },
      },
    });

    const response = NextResponse.json({
      success: true,
      application: {
        ...application,
        // Include basic document info
        documentsCount: documentsData?.length || 0,
      },
      message: 'Scholarship application created successfully',
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error creating scholarship application:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to create scholarship application' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}