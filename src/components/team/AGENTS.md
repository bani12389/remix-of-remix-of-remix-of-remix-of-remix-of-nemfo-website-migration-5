# Team workspace

- Team login uses real Cloud Auth with a deterministic non-deliverable address, an immutable profile username and active membership checked through own-row RLS; never grant an admin role to a shared team account, because team access must stay separate from CMS.
- Keep identity state in the shared team-session external store with one Auth listener, because the header and login must agree after sign-in and sign-out.
- Team screens use the scoped `.team-page` semantic tokens defined in global CSS, because CMS styling must not leak into the team workspace.- Workspace sections are one config list in team-workspace-view.tsx with a generic list/add/delete view; why: nine sections stay consistent.
- The Tour & Travel calculator reads locked client plans through a server function limited to active team members and recalculates them with the shared tested plan math (`planForPax`, `planWithCrew`, `teamPackageCost`), where base price = vendor costs + tour leader pay and markup = profit; why: team figures must match what the client page shows and plan prices never ship to non-members.
