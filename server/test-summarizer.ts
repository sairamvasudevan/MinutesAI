import { generateSummary } from './summarizer';

const bigText = `Good morning everyone. Let's get started. The main objective of today's meeting is to review the progress made over the last two weeks, discuss the pending action items, identify any blockers, and finalize the plan for the upcoming release. Before we begin, does anyone have anything urgent that needs to be added to the agenda? Alright, let's proceed.

Over the last sprint, we completed most of the core development work for the new platform. The authentication module has been implemented, the dashboard redesign is almost complete, and the reporting functionality is now available for internal testing. Performance has also improved significantly after optimizing the backend APIs, and the average response time has been reduced by nearly fifty percent. However, there are still a few areas that require attention before we can move into the final testing phase.

One of the biggest concerns at the moment is the notification service. During peak load testing, duplicate notifications were sent to a few users because of retry logic in the event processing system. This issue has been reproduced only a handful of times, making it difficult to identify the exact root cause. The engineering team has already started collecting additional logs from the staging environment, and a permanent fix is expected within the next two days. Until then, the issue remains a medium-priority blocker for the release.

Moving on to the user interface, the overall feedback from the design review has been positive. The navigation is much simpler than before, accessibility improvements have been incorporated across most screens, and the typography now aligns with the latest design guidelines. There are still a few pending changes on the analytics dashboard because additional charts were requested during the previous review. Once the revised designs are finalized, implementation should not take more than a couple of working days.

Regarding quality assurance, regression testing is currently underway. A majority of the automated test cases are passing successfully, although several tests started failing after the recent interface updates. Initial analysis suggests that these failures are related to changes in the user interface rather than functional defects. Apart from these, a number of defects identified during the previous sprint have already been resolved, while a small number remain under investigation. The QA team expects to complete the remaining validation within this week, provided no critical defects are introduced by the upcoming code changes.

Customer feedback from the pilot rollout has been encouraging. Users appreciate the cleaner dashboard and improved application performance, but many have requested better export capabilities for reports. Spreadsheet export appears to be the highest priority request, while PDF export is considered a nice-to-have feature that can be scheduled for a future release. There were also suggestions to improve filtering options, simplify the onboarding flow, and provide more detailed error messages when operations fail.

From the infrastructure perspective, the production environment has been upgraded to support significantly higher traffic than the current usage. Load testing indicates that the application can comfortably handle the projected increase in concurrent users expected during launch. However, storage utilization has crossed the recommended threshold due to accumulated application logs. A cleanup process has been planned to archive older logs and reclaim storage before deployment. Backup automation also requires a minor configuration update to prevent similar issues in the future.

Security testing has been completed by the external assessment team. Most of the identified findings have already been addressed, including improvements to authentication flows and input validation. A few lower-priority recommendations remain open, including enhancements to session timeout handling and additional validation for file uploads. These issues are not considered release blockers but should ideally be completed before the public launch.

On the marketing side, preparations for the product launch are progressing steadily. The website content has been finalized, promotional materials are under review, and social media campaigns are currently being designed. The only dependency delaying publication is the availability of finalized product screenshots and confirmation of the official release date. Once these are available, the marketing team expects to complete all launch assets within three business days.

Finance has approved the majority of the planned launch budget, although one vendor quotation exceeded the allocated amount. Alternative proposals are currently being evaluated to reduce costs without affecting the overall quality of the promotional campaign. Procurement expects a final decision by the end of the week.

Looking ahead, the focus for the next sprint will be on resolving all remaining critical defects, completing regression testing, finalizing the analytics dashboard, validating production infrastructure, completing security recommendations, and preparing the deployment checklist. Internal user acceptance testing is scheduled to begin next Monday, followed by a production readiness review later in the week. Assuming no major issues are discovered, the target is to complete deployment shortly afterward.

Before concluding, let's quickly review the outstanding action items. The notification issue requires additional debugging and a permanent fix. The analytics dashboard needs its final design and implementation. The quality assurance team will complete regression testing and verify all pending fixes. The infrastructure team will archive old logs and validate backup automation. Marketing will finalize campaign materials once screenshots and release dates are confirmed. Finance will conclude vendor negotiations and confirm the final launch budget. Customer support will prepare onboarding documentation and frequently asked questions for new users, while the product team will oversee user acceptance testing and coordinate the overall release process.

That covers everything planned for today's discussion. If there are no additional questions or concerns, we'll circulate the updated action items after the meeting, track progress over the next few days, and reconvene during the next sprint review to evaluate readiness for release.`;

console.log("\n=========================================");
console.log("GENERATED MINUTES OF THE MEETING (Top 3 Sentences)");
console.log("=========================================");
const summary = generateSummary(bigText, 3);
console.log(summary);

console.log("\n=========================================");
console.log("GENERATED MINUTES OF THE MEETING (Top 5 Sentences for deeper context)");
console.log("=========================================");
const summary5 = generateSummary(bigText, 5);
console.log(summary5);
