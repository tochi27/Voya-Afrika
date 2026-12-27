# Admin roles

The developer brief (§5) proposes four admin roles. They are built in, with the permissions below
as a **proposal**: VoyaAfrika still needs to confirm the final permissions and the named users
before user acceptance testing. Roles are set on each team member under Admin → Team members.

| Area                                               | Super Administrator  | Operations / Booking Management        | Customer Support                 | Content Management               |
| -------------------------------------------------- | -------------------- | -------------------------------------- | -------------------------------- | -------------------------------- |
| Team members, Site settings                        | Manage               | —                                      | —                                | —                                |
| Enquiries                                          | Manage, delete       | Manage                                 | Manage                           | —                                |
| Bookings                                           | Manage, delete       | Create and update                      | View                             | —                                |
| Booking documents                                  | Manage, delete       | Upload and update                      | View                             | —                                |
| Customers                                          | Manage, delete       | View and update                        | View and update                  | —                                |
| Payment details on bookings                        | Edit                 | View                                   | View                             | —                                |
| Partners                                           | Manage, delete       | Manage (incl. commission and contacts) | View (no commission or contacts) | View (no commission or contacts) |
| Partner referrals                                  | View, delete         | View                                   | —                                | —                                |
| Tours and vacation packages                        | Manage               | Manage                                 | —                                | Manage                           |
| Approve online payment for an offering             | Yes                  | Yes                                    | —                                | No                               |
| Destinations, blog, FAQs, testimonials, About page | Manage               | —                                      | —                                | Manage                           |
| Legal pages                                        | Create, edit, delete | —                                      | —                                | Edit                             |
| Media library                                      | Manage               | Upload and edit                        | —                                | Manage                           |

Notes:

- "Approve online payment" is the tick on a tour or package that allows "Book & pay online".
  Content editors can prepare an offering but cannot switch payment on.
- The first account created is always a Super Administrator.
- Stored role values predate the brief: `admin` = Super Administrator, `editor` = Content
  Management, `agent` = Customer Support, `operations` = Operations. See `src/access/index.ts`.
