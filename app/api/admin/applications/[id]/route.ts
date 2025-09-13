import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import { withRateLimit, withSecurity } from '@/lib/middleware';
import { sendApplicationStatusUpdate } from '@/lib/email';

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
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

    // Authorization check
    if (!['COLLEGE_ADMIN', 'DEPARTMENT_HEAD', 'SUPER_ADMIN', 'AUDITOR'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const application = await prisma.scholarshipApplication.findFirst({
      where: {
        id: params.id,
        ...(session.user.role === 'COLLEGE_ADMIN' && session.user.institutionId 
          ? { institutionId: session.user.institutionId }
          : {}),
        ...(session.user.role === 'DEPARTMENT_HEAD' && session.user.departmentId
          ? { departmentId: session.user.departmentId }
          : {}),
      },
      include: {
        applicant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            image: true,
            dateOfBirth: true,
            address: true,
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
            purpose: true,
            targetAmount: true,
            raisedAmount: true,
            remainingAmount: true,
          },
        },
        documents: {
          select: {
            id: true,
            fileName: true,
            originalName: true,
            fileType: true,
            fileSize: true,
            filePath: true,
            documentType: true,
            status: true,
            uploadedAt: true,
          },
        },
        reviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                role: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      success: true,
      application,
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error fetching application:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to fetch application' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'admin');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Authorization check
    if (!['COLLEGE_ADMIN', 'DEPARTMENT_HEAD', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { 
      status, 
      reviewComments, 
      approvedAmount, 
      rejectionReason,
      internalNotes 
    } = body;

    // Validate status
    const validStatuses = ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Find the application
    const application = await prisma.scholarshipApplication.findFirst({
      where: {
        id: params.id,
        ...(session.user.role === 'COLLEGE_ADMIN' && session.user.institutionId 
          ? { institutionId: session.user.institutionId }
          : {}),
        ...(session.user.role === 'DEPARTMENT_HEAD' && session.user.departmentId
          ? { departmentId: session.user.departmentId }
          : {}),
      },
      include: {
        applicant: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        fund: {
          select: {
            id: true,
            name: true,
            remainingAmount: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Check if approved amount is within fund limits
    if (status === 'APPROVED' && approvedAmount) {
      if (approvedAmount > application.fund.remainingAmount) {
        return NextResponse.json(
          { error: 'Approved amount exceeds available fund balance' },
          { status: 400 }
        );
      }
    }

    // Store old values for audit
    const oldStatus = application.status;
    const oldApprovedAmount = application.approvedAmount;

    // Update the application
    const updatedApplication = await prisma.scholarshipApplication.update({
      where: { id: params.id },
      data: {
        status,
        approvedAmount: approvedAmount ? parseFloat(approvedAmount) : null,
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        reviewedAt: ['APPROVED', 'REJECTED'].includes(status) ? new Date() : null,
        reviewedBy: ['APPROVED', 'REJECTED'].includes(status) ? session.user.id : null,
      },
    });

    // Create review record
    const review = await prisma.applicationReview.create({
      data: {
        status,
        comments: reviewComments || '',
        internalNotes: internalNotes || '',
        approvedAmount: approvedAmount ? parseFloat(approvedAmount) : null,
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        applicationId: params.id,
        reviewerId: session.user.id,
      },
    });

    // Update fund remaining amount if approved
    if (status === 'APPROVED' && approvedAmount) {
      await prisma.fund.update({
        where: { id: application.fundId },
        data: {
          remainingAmount: {
            decrement: parseFloat(approvedAmount),
          },
          allocatedAmount: {
            increment: parseFloat(approvedAmount),
          },
        },
      });
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entityType: 'ScholarshipApplication',
        entityId: application.id,
        userId: session.user.id,
        oldValues: {
          status: oldStatus,
          approvedAmount: oldApprovedAmount,
        },
        newValues: {
          status,
          approvedAmount,
          reviewComments,
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
      },
    });

    // Create notification for applicant
    const notificationMessage = {
      APPROVED: `Congratulations! Your scholarship application has been approved${approvedAmount ? ` for ₹${approvedAmount}` : ''}.`,
      REJECTED: `Your scholarship application has been reviewed and unfortunately not approved at this time.`,
      UNDER_REVIEW: 'Your scholarship application is now under review.',
      PENDING: 'Your scholarship application status has been updated to pending.',
    }[status] || 'Your scholarship application status has been updated.';

    await prisma.notification.create({
      data: {
        title: 'Application Status Update',
        message: notificationMessage,
        type: 'APPLICATION_STATUS_CHANGED',
        priority: ['APPROVED', 'REJECTED'].includes(status) ? 'HIGH' : 'MEDIUM',
        userId: application.applicantId,
        data: {
          applicationId: application.id,
          applicationNumber: application.applicationNumber,
          status,
          approvedAmount,
          reviewComments,
        },
      },
    });

    // Send email notification
    try {
      await sendApplicationStatusUpdate(application.applicant.email!, {
        studentName: application.applicant.name!,
        applicationNumber: application.applicationNumber,
        fundName: application.fund.name,
        status: status.replace('_', ' '),
        reviewComments,
        approvedAmount: approvedAmount ? parseFloat(approvedAmount) : undefined,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the operation due to email issues
    }

    // Create notification for admin/reviewer
    if (status === 'APPROVED') {
      await prisma.notification.create({
        data: {
          title: 'Application Approved',
          message: `You have approved the scholarship application ${application.applicationNumber}${approvedAmount ? ` for ₹${approvedAmount}` : ''}.`,
          type: 'APPLICATION_APPROVED',
          priority: 'MEDIUM',
          userId: session.user.id,
          data: {
            applicationId: application.id,
            applicationNumber: application.applicationNumber,
            approvedAmount,
          },
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      application: updatedApplication,
      review,
      message: `Application ${status.toLowerCase().replace('_', ' ')} successfully`,
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error updating application:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'admin');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Authorization check - only super admin can delete applications
    if (session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only super administrators can delete applications' },
        { status: 403 }
      );
    }

    const application = await prisma.scholarshipApplication.findUnique({
      where: { id: params.id },
      include: {
        documents: true,
        reviews: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Soft delete by updating status to CANCELLED
    await prisma.scholarshipApplication.update({
      where: { id: params.id },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date(),
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entityType: 'ScholarshipApplication',
        entityId: application.id,
        userId: session.user.id,
        oldValues: {
          status: application.status,
          applicationNumber: application.applicationNumber,
        },
        newValues: {
          status: 'CANCELLED',
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
      },
    });

    const response = NextResponse.json({
      success: true,
      message: 'Application cancelled successfully',
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error deleting application:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to cancel application' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}