# TruckingCostr AU — store listing draft

Status: internal draft only. Do not submit until the native builds, physical-device checks, store billing, privacy declarations and review notes are final.

## Store identity

- App name: TruckingCostr AU
- Android short description: Know your truck costs, fuel use, job margins and trip records.
- iOS subtitle: Truck costs and job margins
- Developer contact: jeemswelding2@gmail.com
- Website: https://truckingcostrau.com.au/
- Privacy policy: https://truckingcostrau.com.au/privacy.html
- Account deletion URL (Google Play data deletion form/link): https://truckingcostrau.com.au/delete-account.html
- Terms: https://truckingcostrau.com.au/terms.html
- Android build application ID: au.com.truckingcostr.app
- iOS build bundle ID: au.com.truckingcostr.app

## Store description

Know what your truck really costs.

TruckingCostr AU is an Australian trucking tool for owner-drivers and operators who want a clearer picture of their running costs and job figures.

Features in the current beta:
- Save truck details, odometer readings and operating costs.
- Record fuel fills and compare measured full-tank intervals against kilometres travelled.
- Estimate job revenue, direct costs, overheads and job margins from the figures you enter.
- Track tyre fitment, tyre cost per kilometre and maintenance reminders.
- Record GPS trips, routes, distance and GPS speed while the app is active and location permission is granted.
- Browse a starter directory of public weighbridge and inspection locations.
- Back up and restore your workspace using JSON export, and export selected reports as CSV.
- Open a local workspace offline, or sign in for cloud features where your account includes them.

Important limitations:
- GPS recording can be interrupted when the app is suspended or the device is locked. It is not continuous fleet telematics.
- Job, cost, fuel and margin figures are estimates based on user-entered information, not accounting or tax advice.
- The weighbridge directory may be incomplete or out of date. Confirm site access and operating status with the operator.
- ATO/BAS tools are user-entered reminders only. There is no ATO connection, verified BAS preparation or direct lodgement.
- The NHVR notice channel is not connected or endorsed by NHVR.
- Public joke and shared weighbridge-report feeds are not live in this beta.
- Subscription purchases are not enabled.

## App Review notes draft

Select Try demo at launch for sample data, then Jobs and Brisbane → Mackay. More Stuff → Close workspace returns to sign-in. Open local workspace starts with separate records. Provide separate reviewer access for restricted cloud and fleet features. Keep backend services online for review.

Explain that:
- The app is a truck operating-cost and job-estimate tool.
- GPS is optional and is used only when the user starts trip recording.
- ATO reminders do not connect to the ATO and do not lodge a BAS.
- No NHVR endorsement or partnership is claimed.
- Account deletion is available from More Stuff → Delete account & cloud data.
- If subscriptions are not enabled in the review binary, state that clearly and do not list unavailable in-app purchase products.

## Privacy and data-safety preparation

The app may process:
- Account email address and authentication/session identifiers.
- Truck, registration, odometer and maintenance details.
- Job revenue, costs, fuel purchases, expenses and tyre records.
- Optional trip route, GPS coordinates, timestamps, speed and distance. A nearby search can share coordinates with Google Maps.
- Shared fleet names, member invitations and emails, registrations, job notes and status.
- Device-only receipt photo previews and expense details entered by the user.
- Workspace backups created by the user.

Cloud workspace data is stored in the Supabase project hosted in Sydney, Australia. Some workspace data is also stored locally in the device/browser profile. JSON exports are plain files. The app does not currently use advertising or an analytics SDK.

Before completing store privacy/data-safety forms, re-check the final binary and all SDK behaviour. Declare the location and business/financial information accurately. Do not claim that data is encrypted end-to-end or that background GPS is continuous.

## Still required before submission

- Replace beta icon crops with full-resolution brand masters. Check previews against the signed builds. Android listing assets are in the Play draft.
- Confirm bundle/application ID availability and store product identifiers.
- The Supabase allow-list includes truckingcostrau://auth/callback as checked on 14 December 2026. Verify delivery and return on a real phone.
- Real iPhone and Android device tests, including account creation, email confirmation, sign-in, sign-out, account deletion, GPS permissions, file export/restore and app resume.
- Complete StoreKit 2 and Google Play Billing purchase verification before showing subscriptions.
- App-specific privacy/data-safety declarations and age/content rating.
- Store metadata, reviewer demo access, support process and signed production builds.
- Check Apple review guideline 4.2 against the final native functionality.
