# Nova Barter Cooperative Payment System

A mobile-first web application for agricultural cooperatives enabling barter payments, medical advice triage, and revolving credit line management.

## Tech Stack

- **Backend:** Symfony 8, PHP 8.2
- **Frontend:** React.js 18 with Vite
- **Database:** MySQL 8.0
- **Deployment:** Docker, Nginx
- **Domain:** nova.eesu.eu
- **Database Host:** pdb1043.zettahost.bg

## Features

### Authentication
- Face recognition login (POST `/api/auth/face-login`)
- JWT token-based session management
- One login per cooperative/individual user
- Face ID registration for new users

### Payments & Ledger
- **Barter System:** Buyer debit (credit line) → Seller credit (deposit)
- **Double-Entry Ledger:** Append-only immutable accounting records
- **Payment Intents:** Backend-generated payment ID with QR code option
- **Transaction History:** Full audit trail

### Credit Lines
- Admin-controlled initial setup
- Programmatic credit line adjustment
- Revolving credit with daily interest accrual
- APR equalization (target 3% across deposits and credit lines)

### Medical Advice
- Rule-based triage system
- Austin LLM integration (free tier) for AI-powered advice
- Medical request tracking
- Cost tracking for services

### Digital Currency
- Lev (internal "currency unit")
- Integer cents for precision
- Prevents floating-point errors

## Local Development Setup

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for frontend development)
- PHP 8.2 (if developing locally without Docker)

### Quick Start

1. **Clone and setup:**
```bash
cd /home/hogan/nova
```

2. **Configure environment:**
```bash
cp .env .env.local
# Edit .env.local with local database credentials
```

3. **Start services:**
```bash
docker-compose up -d
```

4. **Install dependencies:**
```bash
# Backend
docker-compose exec php composer install

# Frontend
cd frontend && npm install && npm run dev
```

5. **Initialize database:**
```bash
docker-compose exec mysql mysql -u nova_user -pnova_password nova_barter < schema.sql
```

6. **Access the application:**
- Frontend: http://localhost:5173
- API: http://localhost:8000/api
- MySQL: localhost:3306

## Project Structure

```
nova/
├── src/                          # Symfony backend
│   ├── Entity/                   # Doctrine entities (User, Account, Transaction, etc.)
│   ├── Controller/               # API controllers
│   ├── Service/                  # Business logic (Ledger, Authentication, etc.)
│   ├── Security/                 # JWT authentication
│   └── Triage/                   # Medical triage logic
├── frontend/                     # React application
│   ├── src/
│   │   ├── components/           # Reusable components (FaceLogin, etc.)
│   │   ├── pages/                # Page components
│   │   ├── services/             # API service layer
│   │   ├── hooks/                # Custom React hooks
│   │   └── styles/               # Mobile-responsive CSS
│   └── package.json
├── config/                       # Symfony configuration
├── schema.sql                    # Database schema
├── docker-compose.yml            # Local development stack
├── Dockerfile                    # PHP application container
└── nginx.conf                    # Nginx configuration
```

## API Endpoints

### Authentication
- `POST /api/auth/face-login` - Login with face data
- `POST /api/auth/register-face` - Register new face
- `GET /api/auth/verify-token` - Verify JWT token

### Ledger & Transactions
- `GET /api/ledger/balance` - Get account balance
- `GET /api/ledger/transactions` - User transaction history
- `POST /api/transactions/barter` - Create barter transaction
- `POST /api/transactions/{id}/confirm` - Confirm transaction

### Payments
- `POST /api/payments/intent` - Generate payment intent
- `GET /api/payments/qr/{intentId}` - Get QR code
- `POST /api/payments/{intentId}/confirm` - Confirm payment

### Credit Lines
- `GET /api/credit-lines/{userId}` - Get credit line
- `POST /api/credit-lines` - Request new credit line
- `POST /api/credit-lines/{id}/approve` - Admin approve credit

### Medical
- `POST /api/medical/triage` - Submit medical request
- `GET /api/medical/triage/{id}` - Get triage result

## Database Schema Highlights

### Core Tables
- **cooperatives** - Organization entity
- **users** - User accounts with face ID
- **accounts** - User account types (deposit, credit_line)
- **credit_lines** - Revolving credit line configuration
- **transactions** - Transaction records
- **ledger_entries** - Double-entry accounting ledger (append-only)

### Supporting Tables
- **medical_requests** - Medical advice triage
- **offers** - Barter catalog
- **payment_intents** - QR-based payment tracking
- **interest_accruals** - Daily interest calculations

## Key Design Decisions

### Double-Entry Ledger
- Append-only immutable records
- Each barter transaction creates 2 ledger entries (debit/credit)
- Full audit trail maintained
- Balance calculated from ledger history

### Currency Representation
- All amounts stored as integer cents (e.g., 100 = 1 lev)
- Prevents floating-point precision issues
- Easily serializable to JSON

### Interest Calculation
- Daily calculations on account averages
- Separate tracking for deposits and credit lines
- Configurable APR (target 3% balance)
- Records stored in interest_accruals table

### Face Authentication
- SHA-256 hashing of face data
- Optional: Can integrate with biometric APIs
- One face per user initially
- Multiple faces per user for flexibility

## Deployment to Production

### Prerequisites
- VPS with Docker support
- Domain: nova.eesu.eu
- Database access: pdb1043.zettahost.bg:3306

### Production Deployment Steps

1. **Configure production environment:**
```bash
# On production server
export APP_ENV=prod
export APP_SECRET=$(openssl rand -hex 16)
export JWT_SECRET=$(openssl rand -hex 16)
export DATABASE_URL="mysql://user:pass@pdb1043.zettahost.bg:3306/nova_barter"
```

2. **Build and deploy:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. **SSL/HTTPS setup:**
```bash
# Using Certbot with Let's Encrypt
docker run --rm -it \
  -v /etc/letsencrypt:/etc/letsencrypt \
  certbot/certbot certonly \
  --standalone \
  -d nova.eesu.eu \
  -d www.nova.eesu.eu
```

4. **Database migrations:**
```bash
docker-compose exec php php bin/console doctrine:migrations:migrate
```

## Development Workflows

### Add a New Feature

1. **Create database migration** (if needed):
```bash
docker-compose exec php php bin/console make:migration
docker-compose exec php php bin/console doctrine:migrations:migrate
```

2. **Create Entity/Service/Controller:**
- Follow existing patterns in src/
- Write tests (PHPUnit)
- Document API endpoints

3. **Update React Frontend:**
- Add service methods in frontend/src/services/api.js
- Create components if needed
- Test on mobile viewport

### Testing

```bash
# PHP backend tests
docker-compose exec php php bin/phpunit

# Frontend tests (when added)
cd frontend && npm test
```

## Security Considerations

1. **JWT Tokens**
   - Tokens verified on each API request
   - 24-hour expiry by default
   - Secure secret key in .env

2. **Database**
   - All inputs validated
   - Prepared statements via Doctrine
   - SQL injection prevention

3. **Face Authentication**
   - Hash comparison (SHA-256)
   - No raw biometric data stored
   - Can integrate with biometric security APIs

4. **CORS**
   - Configured in nginx.conf
   - Restricted to nova.eesu.eu in production

5. **Ledger Immutability**
   - Entries are append-only
   - Cannot be modified or deleted
   - Full audit trail

## Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Advanced AI triage (multiple LLM integration)
- [ ] Automated credit line adjustment algorithms
- [ ] Real-time QR payment scanning
- [ ] Blockchain integration for ledger (optional)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

## Support & Maintenance

For issues or questions:
1. Check existing documentation
2. Review API error responses
3. Check Docker logs: `docker-compose logs -f`
4. Review MySQL logs for database issues

## License

Proprietary - Agricultural Cooperative Barter System

---

**Last Updated:** July 2, 2026  
**Status:** Initial Development Phase 1
