# Magic Bus field website

Donation pages for the Magic Bus field team who collect donations in person. There are two screens:

1. **Donation form** (`template_2020/index.htm`): amount (₹800, ₹3,000, ₹6,000, ₹12,000 or a custom amount), full name, mobile, email, address, PAN.
2. **Result screens**: thank you (`donationthankyou.htm`), pledge thank you (`donationpledgethankyou.htm`) and payment failed (`donationfailed.htm`). Each has a "Take another donation" or "Try again" button for the next donor.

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

Open http://localhost:8080. The forms don't submit in the preview.

## Deploying

The site runs on IIS with ASP.NET 4.5 and SQL Server. Copy `web/Web.config.example` to `web/Web.config` on the server, fill in the database user and password, and set `Mvc.TemplatePath` to the server's `template_2020` folder.

The form keeps every field name the backend expects. The screen shows one **Full name** box, which is split into `FirstName` and `LastName` on submit. `Title` and `State` are sent empty.

## Before going live

- `template_2020/master.htm` still has a line near the top that redirects every visitor to `donation.magicbus.org/campaign/covid-crisis-recovery-programme`. Remove it, or nobody will see the form.
- Make one test donation to check the backend accepts an empty `Title` and `State`.
