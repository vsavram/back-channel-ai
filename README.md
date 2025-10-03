# BackChannel
## Mentorship & Recruiting Platform

A professional platform connecting mentees with industry professionals for career guidance and recruitment opportunities.

## Features

- 🔐 **User Authentication**: Secure login and registration for mentees and mentors
- 🔍 **Advanced Search**: Find mentors by industry, location, company, and expertise
- 📅 **Booking System**: Schedule and manage mentorship sessions
- 💳 **Payment Processing**: Secure payments through Stripe
- 🎥 **Video Chat**: Integrated video conferencing for sessions
- 📊 **Analytics Dashboard**: Track performance and earnings
- 📧 **Email Notifications**: Automated booking confirmations and reminders
- ⭐ **Review System**: Rate and review mentorship experiences

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **Email**: Resend
- **Video**: Daily.co
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Stripe account
- Resend account
- Daily.co account (for video chat)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/climb.git
cd climb
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values:
- Database connection string
- NextAuth secret
- Stripe API keys
- Resend API key
- Daily.co API key

4. Set up the database:
```bash
npx prisma generate
npx prisma migrate dev
```

5. Run the development server:
```bash
npm run dev
```

6. In a separate terminal, run Stripe webhook listener:
```bash
npm run stripe:listen
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
climb/
├── src/
│   ├── app/              # Next.js 14 app directory
│   ├── components/       # React components
│   ├── lib/             # Utilities and configurations
│   ├── hooks/           # Custom React hooks
│   └── types/           # TypeScript types
├── prisma/              # Database schema and migrations
├── public/              # Static assets
└── ...config files
```

## Key Features Implementation

### Authentication
- Email/password authentication using NextAuth.js
- Role-based access (MENTEE, MENTOR, ADMIN)
- Protected routes for authenticated users

### Mentor Search
- Full-text search across names and bios
- Filter by industry, location, company
- Price range filtering
- Pagination

### Booking System
- Calendar interface for date selection
- Time slot picker with availability
- Duration options (15/30 minutes)
- Automatic meeting link generation

### Payment Processing
- Stripe Checkout integration
- 10% platform fee automatically calculated
- Webhook handling for payment confirmation
- Payment status tracking

### Email Notifications
- Booking confirmations
- 24-hour reminders
- Meeting links included

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Database commands
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate    # Run migrations
npm run prisma:studio      # Open Prisma Studio

# Stripe webhook listener
npm run stripe:listen
```

## Deployment

1. Deploy to Vercel:
```bash
vercel
```

2. Set up environment variables in Vercel dashboard

3. Configure Stripe webhooks to point to your production URL

4. Set up database (recommend Supabase or Railway)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@climb.app or open an issue in the repository.
