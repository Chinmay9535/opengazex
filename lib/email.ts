import nodemailer from 'nodemailer';

// Email configuration
const emailConfig = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER!,
    pass: process.env.EMAIL_PASSWORD!,
  },
};

// Create transporter
const transporter = nodemailer.createTransporter(emailConfig);

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter verification failed:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Base email template
const baseTemplate = (content: string, title: string = 'OpenGazeX Notification') => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #e7e7e7;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 5px;
        }
        .tagline {
            color: #666;
            font-size: 14px;
        }
        .content {
            margin-bottom: 30px;
        }
        .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #2563eb;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: 500;
            margin: 10px 0;
        }
        .button:hover {
            background-color: #1d4ed8;
        }
        .info-box {
            background-color: #f8fafc;
            border-left: 4px solid #2563eb;
            padding: 15px;
            margin: 20px 0;
        }
        .footer {
            text-align: center;
            border-top: 1px solid #e7e7e7;
            padding-top: 20px;
            color: #666;
            font-size: 12px;
        }
        .amount {
            font-size: 24px;
            font-weight: bold;
            color: #059669;
        }
        .status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 500;
            text-transform: uppercase;
        }
        .status.success {
            background-color: #d1fae5;
            color: #065f46;
        }
        .status.pending {
            background-color: #fef3c7;
            color: #92400e;
        }
        .status.failed {
            background-color: #fee2e2;
            color: #991b1b;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">OpenGazeX</div>
            <div class="tagline">Empowering Education Through Giving</div>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>This email was sent from OpenGazeX. Please do not reply to this email.</p>
            <p>If you have any questions, contact us at support@opengazex.com</p>
        </div>
    </div>
</body>
</html>
`;

// Email templates
export const emailTemplates = {
  donationConfirmation: (data: {
    donorName: string;
    amount: number;
    currency: string;
    transactionId: string;
    receiptNumber: string;
    institutionName: string;
    campaignTitle?: string;
    fundName?: string;
  }) => ({
    subject: `Donation Confirmation - ₹${data.amount} to ${data.institutionName}`,
    html: baseTemplate(`
      <h2>Thank You for Your Generous Donation! 🙏</h2>
      <p>Dear ${data.donorName},</p>
      <p>We are thrilled to confirm that your donation has been successfully processed.</p>
      
      <div class="info-box">
        <h3>Donation Details</h3>
        <p><strong>Amount:</strong> <span class="amount">₹${data.amount}</span></p>
        <p><strong>Institution:</strong> ${data.institutionName}</p>
        ${data.campaignTitle ? `<p><strong>Campaign:</strong> ${data.campaignTitle}</p>` : ''}
        ${data.fundName ? `<p><strong>Fund:</strong> ${data.fundName}</p>` : ''}
        <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
        <p><strong>Receipt Number:</strong> ${data.receiptNumber}</p>
        <p><strong>Status:</strong> <span class="status success">Completed</span></p>
      </div>
      
      <p>Your generosity will help make a meaningful impact in the lives of students and the academic community.</p>
      <p>A tax receipt will be generated and made available in your dashboard within 24 hours.</p>
      
      <a href="${process.env.NEXTAUTH_URL}/dashboard/donations" class="button">View Donation History</a>
      
      <p>Thank you once again for supporting education!</p>
      <p>Best regards,<br>The OpenGazeX Team</p>
    `, 'Donation Confirmation'),
  }),

  paymentFailed: (data: {
    donorName: string;
    amount: number;
    institutionName: string;
    errorMessage?: string;
  }) => ({
    subject: `Payment Failed - ₹${data.amount} to ${data.institutionName}`,
    html: baseTemplate(`
      <h2>Payment Processing Failed</h2>
      <p>Dear ${data.donorName},</p>
      <p>We regret to inform you that your donation payment could not be processed.</p>
      
      <div class="info-box">
        <h3>Payment Details</h3>
        <p><strong>Amount:</strong> ₹${data.amount}</p>
        <p><strong>Institution:</strong> ${data.institutionName}</p>
        <p><strong>Status:</strong> <span class="status failed">Failed</span></p>
        ${data.errorMessage ? `<p><strong>Reason:</strong> ${data.errorMessage}</p>` : ''}
      </div>
      
      <p>Please don't worry - no amount has been deducted from your account.</p>
      <p>You can try making the donation again or contact our support team if you continue to face issues.</p>
      
      <a href="${process.env.NEXTAUTH_URL}/donate" class="button">Try Again</a>
      
      <p>If you need assistance, please reach out to our support team.</p>
      <p>Best regards,<br>The OpenGazeX Team</p>
    `, 'Payment Failed'),
  }),

  applicationSubmitted: (data: {
    studentName: string;
    applicationNumber: string;
    fundName: string;
    institutionName: string;
    expectedAmount?: number;
  }) => ({
    subject: `Scholarship Application Submitted - ${data.applicationNumber}`,
    html: baseTemplate(`
      <h2>Scholarship Application Submitted Successfully! 📚</h2>
      <p>Dear ${data.studentName},</p>
      <p>Your scholarship application has been successfully submitted and is now under review.</p>
      
      <div class="info-box">
        <h3>Application Details</h3>
        <p><strong>Application Number:</strong> ${data.applicationNumber}</p>
        <p><strong>Scholarship:</strong> ${data.fundName}</p>
        <p><strong>Institution:</strong> ${data.institutionName}</p>
        ${data.expectedAmount ? `<p><strong>Requested Amount:</strong> ₹${data.expectedAmount}</p>` : ''}
        <p><strong>Status:</strong> <span class="status pending">Under Review</span></p>
      </div>
      
      <p>Your application is now with the admissions committee for review. You can expect to hear back within 15-20 business days.</p>
      <p>You can track the status of your application in your dashboard.</p>
      
      <a href="${process.env.NEXTAUTH_URL}/dashboard/applications" class="button">Track Application</a>
      
      <p>We wish you the best of luck with your application!</p>
      <p>Best regards,<br>The OpenGazeX Team</p>
    `, 'Application Submitted'),
  }),

  applicationStatusUpdate: (data: {
    studentName: string;
    applicationNumber: string;
    fundName: string;
    status: string;
    reviewComments?: string;
    approvedAmount?: number;
  }) => ({
    subject: `Application Status Update - ${data.applicationNumber}`,
    html: baseTemplate(`
      <h2>Application Status Update</h2>
      <p>Dear ${data.studentName},</p>
      <p>There's been an update on your scholarship application.</p>
      
      <div class="info-box">
        <h3>Application Details</h3>
        <p><strong>Application Number:</strong> ${data.applicationNumber}</p>
        <p><strong>Scholarship:</strong> ${data.fundName}</p>
        <p><strong>Status:</strong> <span class="status ${data.status.toLowerCase()}">${data.status}</span></p>
        ${data.approvedAmount ? `<p><strong>Approved Amount:</strong> ₹${data.approvedAmount}</p>` : ''}
      </div>
      
      ${data.reviewComments ? `
        <div class="info-box">
          <h3>Review Comments</h3>
          <p>${data.reviewComments}</p>
        </div>
      ` : ''}
      
      <p>Please check your dashboard for complete details and any next steps required.</p>
      
      <a href="${process.env.NEXTAUTH_URL}/dashboard/applications" class="button">View Details</a>
      
      <p>Best regards,<br>The OpenGazeX Team</p>
    `, 'Application Update'),
  }),

  welcomeEmail: (data: {
    name: string;
    role: string;
  }) => ({
    subject: 'Welcome to OpenGazeX - Empowering Education Together',
    html: baseTemplate(`
      <h2>Welcome to OpenGazeX! 🎉</h2>
      <p>Dear ${data.name},</p>
      <p>Welcome to OpenGazeX, where we're transforming education through the power of giving.</p>
      
      <div class="info-box">
        <h3>Your Account</h3>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Role:</strong> ${data.role}</p>
        <p><strong>Status:</strong> <span class="status success">Active</span></p>
      </div>
      
      <p>You're now part of a community dedicated to making quality education accessible to everyone.</p>
      
      <h3>What you can do:</h3>
      <ul>
        ${data.role === 'STUDENT' ? `
          <li>Apply for scholarships from various institutions</li>
          <li>Track your application status</li>
          <li>Manage your academic profile</li>
        ` : ''}
        ${data.role === 'DONOR' ? `
          <li>Discover and support educational campaigns</li>
          <li>Make secure donations to institutions</li>
          <li>Track your donation impact</li>
        ` : ''}
        ${data.role === 'COLLEGE_ADMIN' ? `
          <li>Manage your institution's campaigns</li>
          <li>Review scholarship applications</li>
          <li>Track donation analytics</li>
        ` : ''}
        <li>View detailed reports and analytics</li>
        <li>Receive real-time notifications</li>
      </ul>
      
      <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">Go to Dashboard</a>
      
      <p>If you have any questions, our support team is here to help!</p>
      <p>Thank you for joining our mission!</p>
      <p>Best regards,<br>The OpenGazeX Team</p>
    `, 'Welcome to OpenGazeX'),
  }),
};

// Send email function
export async function sendEmail(
  to: string | string[],
  subject: string,
  html: string,
  from?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const mailOptions = {
      from: from || `"OpenGazeX" <${process.env.EMAIL_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// Convenience functions for specific email types
export async function sendDonationConfirmation(
  to: string,
  data: Parameters<typeof emailTemplates.donationConfirmation>[0]
) {
  const template = emailTemplates.donationConfirmation(data);
  return await sendEmail(to, template.subject, template.html);
}

export async function sendPaymentFailedNotification(
  to: string,
  data: Parameters<typeof emailTemplates.paymentFailed>[0]
) {
  const template = emailTemplates.paymentFailed(data);
  return await sendEmail(to, template.subject, template.html);
}

export async function sendApplicationSubmittedNotification(
  to: string,
  data: Parameters<typeof emailTemplates.applicationSubmitted>[0]
) {
  const template = emailTemplates.applicationSubmitted(data);
  return await sendEmail(to, template.subject, template.html);
}

export async function sendApplicationStatusUpdate(
  to: string,
  data: Parameters<typeof emailTemplates.applicationStatusUpdate>[0]
) {
  const template = emailTemplates.applicationStatusUpdate(data);
  return await sendEmail(to, template.subject, template.html);
}

export async function sendWelcomeEmail(
  to: string,
  data: Parameters<typeof emailTemplates.welcomeEmail>[0]
) {
  const template = emailTemplates.welcomeEmail(data);
  return await sendEmail(to, template.subject, template.html);
}

// Batch email sending with rate limiting
export async function sendBatchEmails(
  emails: Array<{
    to: string;
    subject: string;
    html: string;
  }>,
  batchSize: number = 10,
  delay: number = 1000
): Promise<{ sent: number; failed: number; errors: string[] }> {
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);
    
    const promises = batch.map(async (email) => {
      const result = await sendEmail(email.to, email.subject, email.html);
      if (result.success) {
        sent++;
      } else {
        failed++;
        errors.push(result.error || 'Unknown error');
      }
    });

    await Promise.all(promises);

    // Add delay between batches to avoid rate limiting
    if (i + batchSize < emails.length) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  return { sent, failed, errors };
}