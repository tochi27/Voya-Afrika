# Domain, DNS and email setup

The developer brief (§1, §8) says VoyaAfrika must own and control the domain, DNS, email and
every provider account. This page lists what has to be set up and in what order. Nothing here is
done by the website code: it is account and DNS work done by whoever controls the domain.

## 1. Confirm who controls the domain (do this first)

- Domain: **voyaafrikatravels.com** (website at `www.voyaafrikatravels.com`).
- Find out which registrar holds it and who can log in. VoyaAfrika must be the registered owner
  and hold the administrator login. The developer gets a separate, limited login if needed.
- Turn on two-factor sign-in and registrar lock, and set the domain to renew automatically.

## 2. Business mailboxes (people send and receive email)

Choose a mail provider in VoyaAfrika's name (for example Google Workspace, Microsoft 365 or Zoho
Mail), then add the records it gives you:

| Record              | Purpose                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| TXT (verification)  | Proves to the provider that VoyaAfrika owns the domain                                                             |
| MX                  | Delivers incoming mail to the provider                                                                             |
| TXT `v=spf1 …`      | Lists who may send mail for the domain (include the provider **and** Resend)                                       |
| DKIM (TXT or CNAME) | Signs outgoing mail                                                                                                |
| TXT `_dmarc`        | Tells receivers what to do with mail that fails the checks. Start with `p=none` and a report address, then tighten |

Mailboxes recommended in the brief:

- `info@voyaafrikatravels.com`: general enquiries, account ownership, and staff alerts from the website
- `support@voyaafrikatravels.com`: customer support (can be an alias or shared inbox to save licences)

Register every provider account (Flutterwave, Travelpayouts, Viator, Booking.com, Google
Analytics, Search Console, Resend, hosting) under these addresses, not personal ones.

## 3. Website email (receipts, confirmations, password resets)

The website sends through **Resend**. In a Resend account owned by VoyaAfrika:

1. Add the domain and create the DNS records Resend shows (SPF include, DKIM, and the return-path
   record). Keep only **one** SPF record for the domain, combining all senders.
2. Create an API key with sending access only, and store it in the hosting provider's secret
   settings, never in chat or in the repository.
3. Set these environment variables in production:

```
RESEND_API_KEY=…            # from step 2
EMAIL_FROM=bookings@voyaafrikatravels.com
EMAIL_FROM_NAME=VoyaAfrika
EMAIL_REPLY_TO=support@voyaafrikatravels.com
STAFF_NOTIFY_EMAIL=info@voyaafrikatravels.com
```

Customer replies to website emails go to `support@`. The launch checklist on the admin dashboard
shows "Email delivery" as ready once Resend is in use.

## 4. Website hosting records

Once hosting is chosen (in VoyaAfrika's account), point the domain at it:

- `www` → CNAME (or A record) given by the host
- the bare domain `voyaafrikatravels.com` → redirect to `www`
- a separate `staging.` subdomain for the test environment, with its own database

## 5. Verifications that need DNS

- **Google Search Console**: a TXT record to verify the whole domain.
- **Payment and affiliate providers** may ask for a TXT record or a page on the site.
