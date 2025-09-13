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
    const timeRange = searchParams.get('timeRange') || '30'; // days
    const institutionId = searchParams.get('institutionId');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    // Calculate date ranges
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange));

    // Build where clause based on user role
    let institutionFilter: any = {};
    
    if (session.user.role === 'COLLEGE_ADMIN' && session.user.institutionId) {
      institutionFilter = { institutionId: session.user.institutionId };
    } else if (institutionId && ['SUPER_ADMIN', 'AUDITOR'].includes(session.user.role)) {
      institutionFilter = { institutionId };
    }

    // Fund analytics
    const fundsAnalytics = await prisma.fund.findMany({
      where: {
        ...institutionFilter,
        ...(!includeInactive ? { status: 'ACTIVE' } : {}),
      },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        donations: {
          where: {
            status: 'COMPLETED',
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            id: true,
            amount: true,
            createdAt: true,
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        scholarshipApplications: {
          where: {
            status: { in: ['APPROVED', 'UNDER_REVIEW'] },
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            id: true,
            status: true,
            approvedAmount: true,
            expectedAmount: true,
            createdAt: true,
            applicant: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Campaign analytics
    const campaignAnalytics = await prisma.campaign.findMany({
      where: {
        ...institutionFilter,
        ...(!includeInactive ? { status: 'ACTIVE' } : {}),
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        donations: {
          where: {
            status: 'COMPLETED',
          },
          select: {
            id: true,
            amount: true,
            createdAt: true,
          },
        },
      },
    });

    // Overall donation statistics
    const donationStats = await prisma.donation.aggregate({
      where: {
        ...institutionFilter,
        status: 'COMPLETED',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
      _avg: {
        amount: true,
      },
    });

    // Application statistics
    const applicationStats = await prisma.scholarshipApplication.groupBy({
      by: ['status'],
      where: {
        ...institutionFilter,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _count: {
        id: true,
      },
      _sum: {
        approvedAmount: true,
        expectedAmount: true,
      },
    });

    // Daily donation trends
    const dailyTrends = await prisma.$queryRaw`
      SELECT 
        DATE(d.created_at) as date,
        COUNT(d.id) as donation_count,
        SUM(d.amount) as total_amount,
        COUNT(DISTINCT d.donor_id) as unique_donors
      FROM donations d
      WHERE d.status = 'COMPLETED'
        AND d.created_at >= ${startDate}
        AND d.created_at <= ${endDate}
        ${institutionFilter.institutionId ? `AND d.institution_id = '${institutionFilter.institutionId}'` : ''}
      GROUP BY DATE(d.created_at)
      ORDER BY date ASC
    `;

    // Top donors
    const topDonors = await prisma.donation.groupBy({
      by: ['donorId'],
      where: {
        ...institutionFilter,
        status: 'COMPLETED',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          amount: 'desc',
        },
      },
      take: 10,
    });

    // Fetch donor details
    const donorIds = topDonors.map(d => d.donorId);
    const donorDetails = await prisma.user.findMany({
      where: {
        id: { in: donorIds },
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    });

    // Map donor details to top donors
    const topDonorsWithDetails = topDonors.map(donor => ({
      ...donor,
      donor: donorDetails.find(d => d.id === donor.donorId),
    }));

    // Fund utilization summary
    const fundUtilization = fundsAnalytics.map(fund => ({
      id: fund.id,
      name: fund.name,
      purpose: fund.purpose,
      institution: fund.institution,
      targetAmount: fund.targetAmount,
      raisedAmount: fund.raisedAmount,
      allocatedAmount: fund.allocatedAmount,
      remainingAmount: fund.remainingAmount,
      utilizationPercentage: fund.targetAmount > 0 
        ? Math.round((fund.allocatedAmount / fund.targetAmount) * 100) 
        : 0,
      fundraisingProgress: fund.targetAmount > 0 
        ? Math.round((fund.raisedAmount / fund.targetAmount) * 100) 
        : 0,
      recentDonations: fund.donations.length,
      totalDonationAmount: fund.donations.reduce((sum, d) => sum + d.amount, 0),
      pendingApplications: fund.scholarshipApplications.filter(a => a.status === 'UNDER_REVIEW').length,
      approvedApplications: fund.scholarshipApplications.filter(a => a.status === 'APPROVED').length,
      approvedAmount: fund.scholarshipApplications
        .filter(a => a.status === 'APPROVED' && a.approvedAmount)
        .reduce((sum, a) => sum + (a.approvedAmount || 0), 0),
    }));

    // Campaign performance
    const campaignPerformance = campaignAnalytics.map(campaign => ({
      id: campaign.id,
      title: campaign.title,
      institution: campaign.institution,
      targetAmount: campaign.targetAmount,
      raisedAmount: campaign.raisedAmount,
      progress: campaign.targetAmount > 0 
        ? Math.round((campaign.raisedAmount / campaign.targetAmount) * 100) 
        : 0,
      donationCount: campaign.donations.length,
      status: campaign.status,
      startDate: campaign.startDate,
      endDate: campaign.endDate,
      daysRemaining: campaign.endDate 
        ? Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
        : null,
    }));

    // Application status breakdown
    const applicationStatusBreakdown = applicationStats.reduce((acc, stat) => {
      acc[stat.status] = {
        count: stat._count.id,
        approvedAmount: stat._sum.approvedAmount || 0,
        expectedAmount: stat._sum.expectedAmount || 0,
      };
      return acc;
    }, {} as Record<string, any>);

    // Recent activities
    const recentActivities = await prisma.$queryRaw`
      SELECT 
        'donation' as type,
        d.id,
        d.amount as value,
        d.created_at as timestamp,
        u.name as user_name,
        i.name as institution_name,
        c.title as campaign_title
      FROM donations d
      JOIN users u ON d.donor_id = u.id
      JOIN institutions i ON d.institution_id = i.id
      LEFT JOIN campaigns c ON d.campaign_id = c.id
      WHERE d.status = 'COMPLETED'
        ${institutionFilter.institutionId ? `AND d.institution_id = '${institutionFilter.institutionId}'` : ''}
        AND d.created_at >= ${startDate}
      
      UNION ALL
      
      SELECT 
        'application' as type,
        sa.id,
        sa.expected_amount as value,
        sa.created_at as timestamp,
        u.name as user_name,
        i.name as institution_name,
        f.name as campaign_title
      FROM scholarship_applications sa
      JOIN users u ON sa.applicant_id = u.id
      JOIN institutions i ON sa.institution_id = i.id
      JOIN funds f ON sa.fund_id = f.id
      WHERE sa.created_at >= ${startDate}
        ${institutionFilter.institutionId ? `AND sa.institution_id = '${institutionFilter.institutionId}'` : ''}
      
      ORDER BY timestamp DESC
      LIMIT 20
    `;

    const response = NextResponse.json({
      success: true,
      timeRange: parseInt(timeRange),
      dateRange: {
        startDate,
        endDate,
      },
      overview: {
        totalDonations: donationStats._sum.amount || 0,
        donationCount: donationStats._count.id || 0,
        averageDonation: donationStats._avg.amount || 0,
        totalFunds: fundsAnalytics.length,
        activeCampaigns: campaignAnalytics.filter(c => c.status === 'ACTIVE').length,
        totalApplications: Object.values(applicationStatusBreakdown).reduce((sum: number, status: any) => sum + status.count, 0),
      },
      fundUtilization,
      campaignPerformance,
      applicationStatusBreakdown,
      topDonors: topDonorsWithDetails,
      dailyTrends,
      recentActivities,
      analytics: {
        donationTrends: dailyTrends,
        fundPerformance: fundUtilization,
        campaignMetrics: campaignPerformance,
      },
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    
    const response = NextResponse.json(
      { error: 'Failed to fetch dashboard analytics' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}