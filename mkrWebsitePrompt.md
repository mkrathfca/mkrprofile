MASTER PROMPT: Recreate and Personalize an Interactive Developer Portfolio Website
1. Your Role

Act as a senior frontend engineer, creative developer, UI/UX designer, motion designer, and full-stack architect.

Your task is to recreate the website below as closely as possible in terms of visual design, layout, animations, interactions, responsiveness, and overall user experience.

Reference website: https://ravi-paribrajak.vercel.app/

I want to build my own version of this website, using my name, identity, biography, projects, social links, achievements, and contact information.

This is not a request for a generic developer portfolio. I want a high-quality recreation of the reference website's complete experience.

The final result should look and feel like the reference website while having entirely personalized content.

2. First: Analyze the Reference Website

Before writing code, thoroughly inspect the reference website.

Explore:

The entire homepage.
Navigation and section transitions.
Hero section typography and layout.
Background colors, borders, spacing, and visual hierarchy.
About section.
Personal timeline.
Project showcase cards.
Technology stack section.
Contact section.
Footer.
Hover effects and micro-interactions.
Animations and transitions.
Responsive behavior on mobile, tablet, and desktop.
All clickable links and buttons.
Keyboard shortcuts.
The animated website-building experience.

Pay particular attention to the unique animation at the bottom of the reference website.

It features:

18 animated agents or cursors.
An experience in which these agents appear to assemble the webpage.
A replay shortcut using R.
A slow-animation mode using A.
A Space key interaction to start the animation.
Animation controls such as Auto and 1x.

Understand how the experience works and recreate its behavior as closely as reasonably possible.

Do not start implementing until you have established a clear understanding of the reference design.

If a particular interaction cannot be inspected directly, implement a polished equivalent based on its visible behavior.

3. Overall Design Philosophy

The website should communicate:

Technical expertise.
Creativity.
Engineering ability.
A strong personal identity.
Attention to detail.
A builder's mindset.

Design characteristics to preserve:

Minimalist but distinctive visual design.
Modern developer/creative-technologist aesthetic.
Strong typography.
Generous whitespace.
Carefully controlled visual hierarchy.
Subtle borders and separators.
Sophisticated use of animation.
Smooth scrolling.
Elegant transitions.
A cohesive visual language.

Avoid:

Generic SaaS landing-page styling.
Excessive gradients.
Unnecessary glassmorphism.
Oversized decorative illustrations.
Excessive rounded cards.
Random animations.
Unnecessary visual clutter.

The result should feel like a professionally designed personal website, not a premade portfolio template.

4. Website Structure

Build a complete single-page portfolio with the following sections.

A. Navigation Bar

Create a minimal navigation bar matching the reference.

Include:

Personal logo or initials.
About.
Work.
Stack.
Contact.
Availability status, such as "Open to opportunities" or "Available for projects."

Requirements:

Smooth-scroll navigation.
Active section indication where appropriate.
Responsive mobile navigation.
Subtle hover effects.
Proper spacing and typography.
Navigation should remain usable throughout the website.
B. Hero Section

This is the most important first impression.

Recreate the reference hero layout as closely as possible.

Include:

A small introductory line: "Hello, I'm".
My name in very large, bold, visually dominant typography.
Professional designation, such as "Full-stack developer and tech creator."
A short personal introduction.
Primary CTA: "See my work".
Secondary CTA: Social media profile.
A small availability or personal status indicator.

The hero should immediately communicate who I am and what I build.

Use responsive typography and maintain the original visual hierarchy.

The hero must look excellent on both desktop and mobile.

C. Currently Building Section

Create a section similar to "On the bench right now".

Show three currently active projects, experiments, or learning initiatives.

Each item should have:

Project or initiative name.
One-sentence description.
Optional status indicator.
Optional external link.

Keep the presentation minimal and consistent with the reference.

D. Personal Statistics

Create a compact statistics area.

Possible statistics:

Number of projects built.
Years of development experience.
Social media audience.
Number of products launched.
Number of technologies explored.

These values must be editable.

Do not invent achievements or statistics. Use placeholders until I provide accurate information.

E. About Me Section

Recreate the reference's personal introduction section.

Include:

A heading such as "How I got here".
A detailed personal introduction.
Educational background.
My interests and technical focus.
My approach to building products.
A short personal philosophy or memorable statement.

The writing should feel natural, personal, and authentic.

Avoid generic AI-generated descriptions such as "I am passionate about leveraging technology to make a difference."

F. Personal Timeline

Create an elegant chronological timeline.

Each timeline entry should contain:

Year.
Achievement or milestone.
Short description.

Examples of milestones:

Started programming.
Built my first application.
Started exploring hardware.
Launched my first product.
Started creating technical content.
Participated in hackathons.
Delivered a technical presentation.

Use only actual milestones that I provide.

Make the timeline visually similar to the reference, with subtle separators and clear chronological hierarchy.

G. Projects Showcase

This section is extremely important.

Recreate the "Things I've shipped" section.

Display projects in a clean, organized grid or layout matching the reference.

Support different project categories:

Software applications.
Hardware projects.
AI/ML projects.
Open-source projects.
Experimental projects.

Each project should support:

Project name.
Project category.
Short description.
Technology tags.
Project thumbnail or screenshot.
GitHub repository link.
Live demo link.
Optional documentation link.

Example project data structure:

{ name: "Project Name", category: "Software", description: "A short description of the project.", technologies: ["React", "TypeScript", "Node.js"], image: "/images/project.png", github: "https://github.com/username/project", demo: "https://example.com" }

Important requirements:

Match the reference's visual treatment of project cards.
Use consistent card spacing.
Add subtle hover interactions.
Make project links functional.
Support missing images gracefully.
Make the entire project presentation responsive.

Do not invent project descriptions or repository URLs.

H. Technology Stack

Recreate the "What I build with" section.

Organize technologies into categories.

Suggested categories:

Software Development

Programming languages.
Frontend frameworks.
Backend frameworks.
Databases.
Developer tools.

Hardware

Microcontrollers.
Sensors.
Embedded systems.
Communication protocols.

AI and Machine Learning

LLMs.
AI frameworks.
Machine learning tools.
Automation platforms.

Content Creation

Video editing.
Motion graphics.
Audio production.
Design tools.

Use a clean typographic layout with subtle separators.

Avoid unnecessary skill progress bars and percentage ratings.

I. Contact Section

Recreate the final CTA section.

Include a heading similar to:

"Got something to build?"

Add a short message explaining what opportunities I am open to.

Provide functional links for:

Email.
GitHub.
LinkedIn.
Instagram.
YouTube.
Other relevant social profiles.

Make email links use mailto: and external links open correctly.

Add a footer containing:

My initials or personal logo.
Copyright information.
Social links.
A small personal tagline.
5. Signature Feature: 18-Agent Website Assembly Animation

This is the most distinctive feature of the reference website.

I want this experience recreated as a major part of the project.

At the bottom of the website, build an interactive animation that visually demonstrates 18 agents assembling the website.

Animation concept

Create 18 visually distinct animated cursors or agent indicators.

They should appear to work collaboratively to assemble the webpage.

The animation should communicate:

Multiple agents working simultaneously.
Different sections being constructed.
A coordinated building process.
A sense of activity and technical creativity.
Functional requirements

Implement the following:

1. Start animation

Pressing Space should trigger the animation.

2. Replay animation

Pressing R should restart the animation from the beginning.

3. Slow mode

Pressing A should activate a slower animation mode.

4. Auto mode

Provide an Auto button that controls automatic playback behavior.

5. Playback speed

Provide a speed control, including 1x playback.

6. Agent count

Display the number of agents: 18.

7. Progress indicator

Show the current animation progress.

8. Visual agent activity

Each agent should have:

A distinct cursor or marker.
A movement path.
A target position.
An assigned section or task.
An individual animation sequence.
Technical implementation

Use Framer Motion or an equivalent animation library.

Use deterministic animation sequences rather than random movements on every render.

Implement a reusable agent system.

Each agent should have its own configuration:

{ id: 1, name: "Agent 01", color: "#...", startPosition: {}, targetPosition: {}, assignedTask: "Build hero section", duration: 2 }

Coordinate the animation so that the overall sequence feels intentional.

Use CSS transforms and GPU-friendly animations.

Avoid unnecessary rerenders.

Ensure that the animation does not interfere with normal scrolling or website navigation.

Keyboard interaction

Implement global keyboard shortcuts:

Space: Start animation.
R: Replay animation.
A: Toggle slow mode.

Important:

Do not trigger these shortcuts while the user is typing in an input or textarea.
Prevent Space from accidentally scrolling the page when it is being used as an animation control.
Provide visible instructions explaining the shortcuts.
Make all controls accessible through mouse and keyboard.

On mobile, provide visible touch controls because physical keyboard shortcuts are unavailable.

6. Animation and Interaction Quality

The entire website should feel polished.

Implement:

Smooth scrolling.
Subtle entrance animations.
Section reveal animations.
Text transitions where appropriate.
Project card hover effects.
Navigation hover states.
Button interaction states.
Timeline reveal effects.
Responsive animation behavior.

Use animation sparingly.

The objective is to make the website feel alive without compromising usability or performance.

Respect the user's reduced-motion preference.

7. Technology Stack

Use the following preferred stack unless the reference inspection reveals a strong reason to choose otherwise.

Next.js with App Router.
React.
TypeScript.
Tailwind CSS.
Framer Motion.
Lucide React for icons.

Use modern, maintainable React architecture.

Recommended structure:

src/ app/ layout.tsx page.tsx globals.css components/ Navbar.tsx Hero.tsx CurrentlyBuilding.tsx Stats.tsx About.tsx Timeline.tsx Projects.tsx ProjectCard.tsx TechStack.tsx Contact.tsx Footer.tsx AgentAnimation/ AgentAnimation.tsx Agent.tsx AnimationControls.tsx agentConfig.ts data/ profile.ts projects.ts timeline.ts technologies.ts hooks/ useKeyboardShortcuts.ts useActiveSection.ts lib/ utils.ts types/ index.ts

This is a suggested structure. Modify it if a better architecture is appropriate.

Keep components modular and reusable.

Avoid putting the entire website into one enormous component.

8. Personalization System

Make all personal information easy to customize.

Create a central profile configuration file.

For example:

export const profile = { name: "YOUR NAME", initials: "YN", designation: "Full-stack Developer", tagline: "I build software, experiment with hardware, and share what I learn.", location: "Your City, Country", email: "your@email.com",

social: { github: "", linkedin: "", instagram: "", youtube: "" },

statistics: [],

currentlyBuilding: [],

biography: "",

timeline: [],

projects: [],

technologies: [] };

All sections should obtain their personal content from configuration or data files.

This will make future updates easy without changing the design or component architecture.

If information is missing, use clearly marked placeholders.

Never present placeholder information as real achievements.

9. Responsive Design

The website must work perfectly across:

Large desktop screens.
Standard laptops.
Tablets.
Mobile phones.

Pay special attention to:

Hero typography scaling.
Navigation behavior.
Project card layouts.
Timeline layout.
Section spacing.
Animation positioning.
Touch interactions.
Horizontal overflow.

There must be no accidental horizontal scrolling.

Mobile should feel like a deliberately designed version, not simply a compressed desktop layout.

10. Performance and Accessibility

Implement:

Semantic HTML.
Accessible navigation.
Proper heading hierarchy.
Keyboard accessibility.
Visible focus states.
Descriptive image alt text.
Reduced-motion support.
Optimized images.
Lazy loading where appropriate.
Efficient animation rendering.
No unnecessary dependencies.

Target excellent Core Web Vitals and a high Lighthouse score.

Avoid loading large animation libraries or assets unnecessarily.

11. SEO and Metadata

Configure:

Custom page title.
Meta description.
Open Graph metadata.
Social sharing preview.
Favicon.
Canonical URL.
Appropriate semantic metadata.

The website should be search-engine friendly.

12. Development and Execution Instructions

Follow this exact workflow.

Phase 1: Reference analysis

Inspect the original website and document the visual system, component structure, layout, and interactions.

Phase 2: Project setup

Create the Next.js project and install dependencies.

Phase 3: Design implementation

Build the global styles, typography, layout, navigation, and all page sections.

Phase 4: Interactions

Implement navigation, project links, hover states, keyboard shortcuts, and all animations.

Phase 5: Signature animation

Build and test the complete 18-agent animation experience.

Phase 6: Responsive implementation

Test the website at mobile, tablet, laptop, and desktop breakpoints.

Phase 7: Quality assurance

Check:

Every section renders correctly.
Every button works.
Every link works.
Keyboard shortcuts work.
Animation can be started and replayed.
Slow mode works.
Auto mode works.
Responsive layouts work.
No console errors exist.
No missing assets exist.
No horizontal overflow exists.

Phase 8: Final polish

Compare the implementation with the reference website.

Adjust typography, spacing, proportions, colors, animations, and interactions until the result is as visually faithful as possible.

13. Important Rules
Do not produce a generic portfolio.
Do not skip any section.
Do not simplify the 18-agent animation into a static illustration.
Do not create non-functional buttons.
Do not leave placeholder links disguised as working links.
Do not invent personal achievements or project details.
Do not compromise the desktop design to accommodate mobile.
Do not use random animations simply to make the website look animated.
Do not put all the code into a single file.
Do not stop after creating the initial homepage.

Build the complete, production-quality website.

The reference website should guide the visual and interaction design. Implement the experience independently using original code and my own content and assets.

14. Final Deliverable

I expect:

Complete working source code.
All website sections.
All responsive layouts.
Fully working navigation.
Functional project and social links.
Complete animation system.
All keyboard shortcuts.
Personalized configuration files.
SEO metadata.
Clean and maintainable architecture.
Instructions for running locally.
Instructions for deploying to Vercel.

Do not merely give me code snippets or a design proposal.

Actually build the complete website in the available project workspace, run it, test it, and fix any errors.

The final result should be a polished, highly faithful recreation of the reference website's experience, personalized entirely around my identity.