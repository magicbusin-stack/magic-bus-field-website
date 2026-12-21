# Magic Bus field website

Donation pages for the Magic Bus field team who collect donations in person. There are two screens:

1. **Donation form** (`template_2020/index.htm`): amount (₹3,000, ₹6,000, ₹12,000 or ₹18,000, each times 1 to 4 children, or a custom amount), first and last name, mobile, email, date of birth (optional, sent as `BirthDate` in YYYY-MM-DD like the live form), address, PAN.
2. **Result screens**: thank you (`donationthankyou.htm`), pledge thank you (`donationpledgethankyou.htm`) and payment failed (`donationfailed.htm`). Each has a "Take another donation" or "Try again" button for the next donor.

## Why the folder is called `template_2020`

The live .NET server reads its pages from a folder with this exact name (set in `Web.config`), so it can't be renamed. The pages in it are the new design. Retired campaign pages and old images aren't in this repo.

Some files are kept from the old site on purpose, because the server and payments need them unchanged: the payment hand-off folders (`ot_i`, `ccavenue`, `ccasi`, `ccsi_i`, `enach_i`), the receipt emails (`emails/`), the form scripts in `web/assets/js` and `web/assets/javascripts`, and the compiled server program in `web/bin`.

## Layout

| Path | What it is |
| --- | --- |
| `template_2020/` | Page templates. `master.htm` wraps the form and `msg_master.htm` wraps the result screens. |
| `template_2020/ccavenue`, `ccasi`, `ccsi_i`, `enach_i`, `ot_i` | Payment gateway hand-off pages (unchanged). |
| `template_2020/emails/` | Receipt email templates (unchanged). |
| `web/assets/revamp/` | New design: `css/field.css`, logo and banner photo. |
| `web/assets/js`, `web/assets/javascripts` | Original form and validation scripts the backend depends on. |
| `web/bin/` | Compiled ASP.NET application (Vici MVC). |
| `web/Web.config.example` | Server config with the database credentials removed. |
| `preview/server.js` | Local preview without .NET or SQL Server. |

## Preview locally

```
node preview/server.js
```

Open http://localhost:8080. The preview has no backend, so it stands in for two things the live server does:

- **Form check:** the live server adds `$ProMesh.ValidateForm` to the page. The preview adds a copy that runs the checks the backend is known to make (first name, email, mobile, PAN above ₹10,000).
- **Payment:** on the live site, Proceed to pay opens Worldline's secure payment window (UPI, cards, net banking, wallets). The preview shows a sample of that step, with buttons to see the thank-you or failed screen.

## Deploying

The site runs on IIS with ASP.NET 4.5 and SQL Server. Copy `web/Web.config.example` to `web/Web.config` on the server, fill in the database user and password, and set `Mvc.TemplatePath` to the server's `template_2020` folder.

The form keeps every field name the backend expects. First and last name are both required on screen (the backend itself requires only first name). `Title` and `State` are not asked and are sent empty.

## Giving options (matched to the live site, December 2026)

The form copies how https://donation.magicbus.org/ works today:

- **One-time** sends `PaymentMode=3`. **Monthly** sends `PaymentMode=4`, which becomes `5` (Net Banking) or `7` (UPI) on submit, plus `Frequency` (1 monthly, 2 quarterly, 3 half-yearly, 4 yearly).
- Hidden values match the live page: `GivingType=1`, `BillingCycle=15`.
- Donors who are not Indian citizens pick USD or GBP and go to www.magicbususa.org/donate/ (USD) or magicbusuk.org/donate/ (GBP). There is no Impact Guru link.

**The templates in this repo came from an older copy than the live server.** The live server is newer: it offers UPI for monthly giving, but no UPI hand-off page is in this repo. When deploying, upload only the page files changed here (`index.htm`, `master.htm`, `msg_master.htm`, the three result pages and `web/assets/revamp/`). Don't overwrite the server's payment folders (`ot_i`, `enach_i`, etc.) or `emails/` with the copies in this repo.

## Children multiplier

Each one-time amount has a 1 to 4 children dropdown. The form multiplies the amount by that number before sending it, using the multiplier the original submit code already had (`amt * bc`). For example, ₹3,000 for 2 children sends `DonationAmount=6000` and `CauseDetails=GEN,0,6000`. The dropdown has no `name`, so no new field reaches the backend. A custom amount is never multiplied. Totals over ₹10,000 need a PAN, as before.

## Before going live

Checked against the live site (donation.magicbus.org) in December 2026. The developer only needs to copy files; no code changes are needed.

**What matches the live site**
- The form sends the same fields with the same names and values as the live form, including `GivingType=1`, `BillingCycle=15`, `PaymentMode` (3 one-time; 5 or 7 monthly) and `Frequency`. Title is always "Mr." and State is left blank, as on the live form when the donor doesn't change them.
- The submit logic (`doBeforeSubmitForm`) is the live site's code line for line. The only addition is the required first and last name check.
- The 7 scripts in `web/assets/js` and `web/assets/javascripts` are identical to the copies on the live server.
- Tracking matches the live page: Google Ads AW-989809957 and its Donation Lead conversion, Analytics UA-31224904-1, Tag Manager GTM-P9MH9PZ (head) and GTM-MPD8CPL (body), and Meta pixels 1049916125202419 and 214427890850938.
- The old redirect to the covid campaign page is removed.

**Upload these files only**
- `template_2020/index.htm`, `master.htm`, `msg_master.htm`
- `template_2020/donationthankyou.htm`, `donationpledgethankyou.htm`, `donationfailed.htm`
- the `web/assets/revamp/` folder

Keep the backups the server already has. Don't upload `web/bin`, `Web.config` or the payment hand-off folders (`ot_i`, `ccavenue`, `ccasi`, `ccsi_i`, `enach_i`) or `emails/`. The server's copies are newer than the ones in this repo.

**After uploading, check on the live site**
1. Make one small real one-time donation (UPI or card) and confirm the thank-you page and receipt email.
2. Start a monthly donation by UPI and by Net Banking and confirm the mandate screen opens.
3. Choose Foreign and check the USD and GBP options open Magic Bus USA and Magic Bus UK.

The result pages' tracking is kept from the older copy, because the live server only shows them after a real donation and they couldn't be compared.
