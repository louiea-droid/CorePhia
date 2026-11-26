// Plain-language guides, one page each at /guides/:slug (GuidePage.jsx), linked
// from the matching program page. Same rules as programs.js: no statistics or
// outcome claims without a source, no medication names, and medication only
// ever as one part of the program, prescribed when clinically appropriate.
// DRAFT COPY: the provider must read these before launch (the page says
// "Medically reviewed", see components/ReviewedLine.jsx). A guide written after
// the last review carries `reviewed: false`, which hides that line and the
// lastReviewed date until the provider has read it; then remove the flag and
// move LAST_REVIEWED, or give that guide its own `reviewedOn` date.
//
// A string in `body` is a paragraph, an array is a bullet list.
export const guides = [
  {
    slug: "how-medical-weight-loss-works",
    published: "2026-10-13",
    program: "medical-care",
    name: "How medical weight loss works",
    title: "How Medical Weight Loss Works | CorePhia, Tampa",
    description:
      "How a physician-guided weight loss program works, from intake to follow-ups, and how a provider decides if medication belongs in it.",
    intro:
      "Medical weight loss means a licensed provider is part of your plan from the start. Instead of a diet you try on your own, your provider looks at your health as a whole and builds a plan with you, then keeps adjusting it as you go.",
    sections: [
      {
        h: "How does medical weight loss start?",
        body: [
          "Weight is tied to many things: sleep, stress, medications you already take, conditions like thyroid problems or diabetes, and what you have tried before. A provider looks at all of it before recommending anything. That is the main difference from a diet plan, which treats everyone the same.",
          "At CorePhia this first step is the intake. It takes about ten minutes and asks about your goals, your medical and family history, your medications and allergies, and what a normal day of eating and movement looks like for you.",
        ],
      },
      {
        h: "What is in a medical weight loss plan?",
        body: [
          "After reviewing your intake, your provider meets with you, asks any follow-up questions, and sets up a plan. A medical weight loss plan usually has several parts that work together:",
          [
            "A meal plan, built by a dietitian around how you already eat.",
            "An exercise plan, matched to your fitness level and your schedule.",
            "Medical care: your provider watches how your health responds and adjusts the plan.",
            "Medication, but only if your provider decides it is clinically appropriate for you.",
          ],
        ],
      },
      {
        h: "Will I need weight loss medication?",
        body: [
          "Prescription weight loss medication can help some people, and it is not right for everyone. Whether it belongs in your plan is a medical decision your provider makes after looking at your history, your other medications, and your goals. Many patients follow the program without it.",
          "When it is prescribed, it is one part of the plan, never the whole plan. Food, movement, and regular follow-ups still do most of the work, and they are what helps results last.",
        ],
      },
      {
        h: "Why do follow-ups matter?",
        body: [
          "Bodies and routines change, so a plan that works in the first month may need to change by the third. At each follow-up you and your care team look at your progress and how the plan fits your life, then change what is not working. Between visits you can send messages to your care team in your patient portal.",
        ],
      },
      {
        h: "Is medical weight loss right for you?",
        body: [
          "Medical weight loss can make sense if you have tried to lose weight on your own without lasting results, if your weight affects your health, or if you want a provider to guide the process. Only a provider can tell you what is appropriate for you, which is why every CorePhia plan starts with a review of your health. CorePhia currently cares for adults located in Florida.",
        ],
      },
    ],
  },
  {
    slug: "what-a-dietitian-does",
    published: "2026-10-13",
    program: "dietitian-services",
    name: "What a dietitian does in a weight loss program",
    title: "What a Dietitian Does in a Weight Loss Program | CorePhia",
    description:
      "What a registered dietitian does in a weight loss program: how they look at how you eat and build a meal plan you can keep.",
    intro:
      "A registered dietitian is a nutrition professional with formal training and a credential to match. In a weight loss program, their job is to help you change how you eat in a way you can keep up, without starting from a template that ignores your life.",
    sections: [
      {
        h: "What is a registered dietitian?",
        body: [
          "Registered Dietitians (sometimes written RDN, for Registered Dietitian Nutritionist) complete a degree in nutrition, supervised practice, and a national exam, and they keep up continuing education. Anyone can call themselves a nutrition coach. A registered dietitian has to meet these standards.",
        ],
      },
      {
        h: "Where does a dietitian start?",
        body: [
          "Your dietitian begins with what a normal day looks like for you: how many meals you eat, what you snack on, what you drink, what you cook, and what you avoid. At CorePhia these answers come from your intake, so the first plan is built on your real habits.",
          "From there, the changes are made step by step. A plan that asks you to give up everything at once rarely lasts. One built around foods you already like has a much better chance.",
        ],
      },
      {
        h: "What does a meal plan cover?",
        body: [
          [
            "Portions and balance across your meals.",
            "Enough protein, fiber, and fluids to stay full and keep your energy up.",
            "Practical choices for busy days, eating out, and the foods you love.",
            "Allergies, restrictions, and cultural or personal food preferences.",
            "Tracking, but only the kind that helps you. Not everyone needs to count calories.",
          ],
        ],
      },
      {
        h: "Does the meal plan change over time?",
        body: [
          "As your weight, routine, and goals change, your meal plan changes with them. At CorePhia your dietitian and your provider share your progress, so your nutrition stays in step with your medical care and your exercise plan. If you are prescribed medication that affects your appetite, your meal plan is adjusted for that too.",
        ],
      },
      {
        h: "Can a dietitian prescribe medication?",
        body: [
          "A dietitian does not prescribe medication or diagnose medical conditions. Those are your provider's job. The two work together, which is why CorePhia puts dietitian services, an exercise plan, medical care, and follow-ups in one program.",
        ],
      },
    ],
  },
  {
    slug: "exercise-for-weight-loss",
    published: "2026-10-13",
    program: "exercise-plan",
    sources: [
      {
        name: "Physical Activity Guidelines for Americans",
        url: "https://odphp.health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines",
      },
    ],
    name: "Exercise for weight loss",
    title: "Exercise for Weight Loss: How a Plan Is Built | CorePhia",
    description:
      "How an exercise plan for weight loss is built: starting from your fitness level, mixing cardio and strength, and progressing safely.",
    intro:
      "Exercise on its own is rarely the fastest way to lose weight, but it is one of the best ways to keep weight off, protect muscle, and feel better while you do it. A good plan starts where you are, not where a fitness app thinks you should be.",
    sections: [
      {
        h: "Why does exercise matter for weight loss?",
        body: [
          "Exercise helps you keep muscle while you lose fat, improves heart health, blood sugar, sleep, and mood, and makes it more likely the weight stays off. Food choices usually drive most of the weight you lose, so exercise does a different job. That is why CorePhia treats exercise as its own part of the program, alongside dietitian services and medical care.",
        ],
      },
      {
        h: "How much exercise do you need?",
        body: [
          "The U.S. Physical Activity Guidelines for Americans recommend that adults get at least 150 minutes a week of moderate activity, such as brisk walking, plus muscle-strengthening activity on at least two days a week. Those are targets to build toward, not where you have to begin. Any movement counts, and starting small is fine.",
        ],
      },
      {
        h: "How is an exercise plan built?",
        body: [
          [
            "It starts from your intake: how often you move now, your health history, and any injuries or limits.",
            "It mixes aerobic activity, like walking or cycling, with strength work you can do at home or at a gym.",
            "It fits your schedule. A plan you can actually follow beats a perfect plan you skip.",
            "It is written down, so you know exactly what to do each week.",
          ],
        ],
      },
      {
        h: "How does the plan progress safely?",
        body: [
          "As you get stronger, your plan asks a little more of you, by adding time, weight, or a new kind of workout. At each follow-up it is reviewed and adjusted. If something hurts, or a health condition limits what you can do, tell your provider so the plan can change. An exercise plan is not physical therapy. If you need treatment for an injury, your provider can point you to the right care.",
        ],
      },
      {
        h: "What if you do not exercise at all?",
        body: [
          "If you do not exercise at all right now, you are exactly who a plan like this is for. The first weeks are about building a habit, not about intensity. A short daily walk is a real start.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-weight-loss-program-in-florida",
    published: "2026-10-15",
    program: "medical-care",
    name: "How to choose a weight loss program in Florida",
    title: "How to Choose a Weight Loss Program in Florida | CorePhia",
    description:
      "Questions to ask before you join a weight loss program in Florida: who is on the care team, how medication is decided, and what follow-up looks like.",
    intro:
      "Weight loss programs in Florida range from a diet app to a full medical practice, and the names do not tell you which is which. Before you sign up for one, a few plain questions will show you what you would actually get.",
    sections: [
      {
        h: "Who is on the care team?",
        body: [
          "Ask who will look after you and what their credentials are. A licensed provider should be involved in any plan that includes medical care. A registered dietitian, not just a coach, should write the meal plan. If you cannot find out who is on the team, that tells you something.",
          "In Florida, the provider also needs to be licensed in the state. CorePhia's provider is licensed in Florida, which is why we currently care for adults located in Florida.",
        ],
      },
      {
        h: "How is medication decided?",
        body: [
          "Be careful with any program that talks about medication before it has asked about your health. Whether medication is appropriate depends on your history, your other medications, and your goals, and it is a decision for a licensed provider. A good program tells you up front that medication is sometimes part of the plan and sometimes not.",
        ],
      },
      {
        h: "Is food and exercise part of it?",
        body: [
          "Medication, if it is used at all, does not replace eating well and moving. Look for a program that includes a meal plan and an exercise plan, not only a prescription. Those are what help results last.",
        ],
      },
      {
        h: "What happens after the first visit?",
        body: [
          "Ask how often you will check in and who you can message between visits. A plan that is set once and never reviewed will not fit you for long. Follow-ups are where your plan gets adjusted as your weight, routine, and health change.",
        ],
      },
      {
        h: "What does it cost, and what does that cover?",
        body: [
          "Ask for the full price and what it includes. Find out whether the program bills insurance or is cash pay. CorePhia is cash pay and does not accept insurance. Our membership does not include or guarantee a prescription.",
        ],
      },
    ],
  },
  {
    slug: "what-to-expect-weight-loss-intake",
    published: "2026-10-15",
    program: "medical-care",
    name: "What to expect when you start a weight loss program",
    title: "What to Expect When You Start a Weight Loss Program | CorePhia",
    description:
      "What happens when you start a medical weight loss program: the health questions you will answer, how your provider uses them, and what to have ready.",
    intro:
      "Starting a medical weight loss program begins with questions, not a prescription. The answers you give let your provider understand your health before suggesting anything. Here is what that looks like at CorePhia.",
    sections: [
      {
        h: "What does the intake ask?",
        body: [
          "The CorePhia intake is a short series of questions, one per screen, and takes about ten minutes. It covers your goals, your height and weight, your medical and family history, your medications and allergies, and what a normal day of eating and movement looks like.",
        ],
      },
      {
        h: "What should you have ready?",
        body: [
          [
            "A list of the medications and supplements you take now.",
            "Any conditions you have been diagnosed with, and the ones that run in your family.",
            "Your current weight and height, as close as you can get.",
            "A rough idea of what you eat and how active you are in a normal week.",
          ],
        ],
      },
      {
        h: "What happens after you submit it?",
        body: [
          "A provider reviews what you sent. If CorePhia is a good fit, your provider meets with you, asks anything the intake did not cover, and sets up your plan. Not everyone is a candidate for every part of the program, and your provider decides what is appropriate for you.",
        ],
      },
      {
        h: "Is your information private?",
        body: [
          "Your answers are used for your care. The intake includes a privacy acknowledgement, and our privacy policy and Notice of Privacy Practices explain how your information is handled. You must be 18 or older to apply, and you must be located in Florida for your visits.",
        ],
      },
      {
        h: "Will you be prescribed medication at the first visit?",
        body: [
          "Not automatically. Medication is one possible part of the plan, and your provider decides whether it is clinically appropriate for you. Many patients follow the program without it.",
        ],
      },
    ],
  },
  {
    slug: "what-happens-at-a-weight-loss-follow-up",
    published: "2026-10-15",
    program: "follow-ups",
    name: "What happens at a weight loss follow-up",
    title: "What Happens at a Weight Loss Follow-Up | CorePhia",
    description:
      "What a weight loss follow-up covers: reviewing your progress, adjusting your meal and exercise plans, and how your portal fits in between visits.",
    intro:
      "A follow-up is where a weight loss plan stops being a first draft. Your care team looks at what has happened since the last visit and changes what is not working.",
    sections: [
      {
        h: "What do you talk about?",
        body: [
          "Your provider asks how the plan is going: how you feel, what has been hard, and what has been easier than you expected. They look at your weight trend and anything that has changed in your health or medications.",
        ],
      },
      {
        h: "What gets adjusted?",
        body: [
          [
            "Your meal plan, if portions, foods, or your schedule need to change.",
            "Your exercise plan, by adding to it or easing it back.",
            "Your medications, if you take any: your provider decides whether to continue, change, or stop.",
            "Your next follow-up date.",
          ],
        ],
      },
      {
        h: "What happens between visits?",
        body: [
          "In your patient portal you can send messages to your care team. Messages are read during working hours, so the portal is not for urgent problems. In an emergency, call 911.",
        ],
      },
      {
        h: "What if progress slows down?",
        body: [
          "Weight does not drop in a straight line, and a slow week does not mean the plan has failed. A follow-up is the place to look at why: sleep, stress, a missed routine, or a plan that no longer fits. Your provider can then make a change instead of leaving you to guess.",
        ],
      },
      {
        h: "How often are follow-ups?",
        body: [
          "It depends on your plan and what your provider recommends.",
        ],
      },
    ],
  },
  {
    slug: "medical-weight-loss-tampa-florida",
    published: "2026-10-15",
    program: "medical-care",
    name: "Medical weight loss in Tampa, Florida",
    title: "Medical Weight Loss in Tampa, Florida | CorePhia",
    description:
      "CorePhia is a physician-built weight loss program based in Tampa, Florida. What the program includes, who it is for, and how to get started.",
    intro:
      "CorePhia is a physician-built weight loss program based in Tampa, Florida. It brings a licensed provider, a registered dietitian, an exercise plan, and regular follow-ups into one program, and it is open to adults located in Florida.",
    sections: [
      {
        h: "What does a Tampa weight loss program include?",
        body: [
          "CorePhia has four parts that work together: medical care from a licensed provider, dietitian services, a comprehensive exercise plan, and follow-ups. Weight loss medication is part of the program only when your provider decides it is clinically appropriate for you.",
        ],
      },
      {
        h: "Who is it for?",
        body: [
          "CorePhia is for adults, 18 or older, who live in Florida and want a provider guiding their weight loss. It can fit people who have tried to lose weight on their own, people whose weight is affecting their health, and people who want a plan built around their own habits instead of a template.",
        ],
      },
      {
        h: "Do you have to live in Tampa?",
        body: [
          "No. We are based in Tampa, but you need to be located in Florida at each visit, because our provider is licensed in Florida. We cannot care for patients outside the state right now.",
        ],
      },
      {
        h: "How do you get started?",
        body: [
          "Start with the intake. It takes about ten minutes and asks about your goals and your health. A provider reviews it, and if CorePhia fits, you move on to your plan. CorePhia is cash pay and does not accept insurance.",
        ],
      },
    ],
  },
  {
    slug: "why-weight-loss-slows-down",
    published: "2026-10-15",
    program: "follow-ups",
    name: "Why weight loss slows down, and what to do about it",
    title: "Why Weight Loss Slows Down and What to Do | CorePhia",
    description:
      "Why weight loss slows or stalls after the first few weeks, what you can check yourself, and when to bring it to your provider.",
    intro:
      "Nearly everyone sees weight loss slow down at some point. It is frustrating, and it does not mean you did something wrong. Knowing the usual reasons makes it easier to decide what to change.",
    sections: [
      {
        h: "Is it normal for weight loss to slow down?",
        body: [
          "Yes. Weight does not fall in a straight line. It moves up and down from day to day with fluid, salt, sleep, and the timing of meals, so a single week tells you little. Look at the trend over several weeks before you decide anything has stalled.",
        ],
      },
      {
        h: "What causes a plateau?",
        body: [
          [
            "Your routine has drifted. Portions creep up and workouts get skipped, usually without you noticing.",
            "Your body is smaller, so the same plan does less than it did at the start.",
            "Sleep or stress has changed. Both affect appetite and energy.",
            "A new medication or health change is affecting your weight.",
            "The plan was too strict to keep up, and you have loosened it.",
          ],
        ],
      },
      {
        h: "What can you check yourself?",
        body: [
          "Look back over the last two weeks. Did the meals and the exercise match the plan? Are you sleeping enough? Has anything changed in your life or your medications? Writing down what you eat for a few days often shows something you did not expect.",
        ],
      },
      {
        h: "What should you avoid?",
        body: [
          "Cutting food sharply or adding a lot of exercise overnight tends to backfire, because it is hard to keep up. Small changes you can hold for weeks work better. If you take medication, do not change the dose on your own.",
        ],
      },
      {
        h: "When should you talk to your provider?",
        body: [
          "If your weight has not moved for several weeks while you are following the plan, bring it to your care team. In your patient portal you can message them between visits, and your plan can be adjusted at your next follow-up. If you feel unwell or have a new symptom, contact your provider instead of waiting. In an emergency, call 911.",
        ],
      },
    ],
  },
  {
    // Prices are written out here (this file is read by the build script, which
    // can't load pricingTiers.js). Change them with pricingTiers.js and llms.txt.
    slug: "medical-weight-loss-cost-florida",
    published: "2026-11-26",
    // Approved on its own day (Louie, 2026-11-26), after the 2026-11-16 review of the rest.
    reviewedOn: "2026-11-26",
    program: "medical-care",
    name: "How much does medical weight loss cost in Florida?",
    title: "Medical Weight Loss Cost in Florida | CorePhia",
    description:
      "What CorePhia costs: $299 or $349 a month, cash pay, no insurance. What each plan includes, when you are charged, and who can join in Florida.",
    intro:
      "CorePhia is a monthly membership. Core is $299 a month and Core Complete is $349 a month. It is cash pay, so there is no insurance to bill, and you are not charged anything until our provider has reviewed your form and accepted you.",
    sections: [
      {
        h: "How much does CorePhia cost?",
        body: [
          "There are two plans, both billed monthly:",
          [
            "Core, $299 a month: a physician consultation and medical evaluation, personalized nutrition guidance, workout and lifestyle recommendations, and a monthly progress review with your provider.",
            "Core Complete, $349 a month: everything in Core, plus a custom meal plan recommendation, 1:1 exercise plans with specialist check-ins, advanced lab testing twice a year, and extra provider visits between your monthly reviews.",
          ],
          "The membership page lists everything each plan includes.",
        ],
      },
      {
        h: "Which plan should you choose?",
        body: [
          "Core covers the whole program: medical care, nutrition, exercise and monthly follow-ups. Core Complete is for people who want more hands-on time with their provider, dietitian and trainer, and lab testing built in. You pick a plan at the end of the intake form.",
        ],
      },
      {
        h: "Does insurance cover it?",
        body: [
          "No. CorePhia does not accept insurance. Because it is cash pay, there are no prior approvals or claims between you and your care.",
        ],
      },
      {
        h: "Is medication included in the price?",
        body: [
          "What you pay for is the program. Medication is one part of that program, and it is prescribed only if a licensed provider decides it is right for you. Membership does not include or guarantee a prescription, and many patients follow the program without one.",
        ],
      },
      {
        h: "When are you charged?",
        body: [
          "After you send the intake form, you add a card on a secure sign-up page. The card is not charged then. Billing starts only once our provider accepts you and we activate your membership. If you are not accepted, you are never charged.",
          "After that, the membership renews each month until you cancel. To cancel, call or email us. The cancellation and refund terms are confirmed in writing when you enroll.",
        ],
      },
      {
        h: "Who can join?",
        body: [
          "Adults 18 or older who are located in Florida. Our provider is licensed in Florida, so you need to be in the state at each visit. You do not need to live in Tampa.",
        ],
      },
    ],
  },
  {
    // New guides from 2026-11-26 (AEO pass). reviewed: false until Dr. Antonious
    // has read them; then drop the flag and give each a reviewedOn date.
    slug: "online-weight-loss-doctor-florida",
    published: "2026-11-26",
    reviewed: false,
    program: "medical-care",
    name: "Can you see a weight loss doctor online in Florida?",
    title: "Online Weight Loss Doctor in Florida | CorePhia",
    description:
      "How online weight loss visits work in Florida, who can use them, and when an in-person visit makes more sense. CorePhia offers both.",
    intro:
      "Yes. In Florida a licensed provider can care for you over video, as long as you are in Florida at the time of the visit. CorePhia offers visits online and in person, so you can choose what fits your week.",
    sections: [
      {
        h: "How does an online weight loss visit work?",
        body: [
          "It works much like an office visit. You fill out the intake form first, so your provider has read your history before you meet. Then you talk over video about your goals, your health and what you have tried before, and you leave with a plan. Follow-ups can happen the same way.",
        ],
      },
      {
        h: "Is online care allowed in Florida?",
        body: [
          "Yes. Florida law lets licensed health care providers treat patients through telehealth, and it holds that care to the same standard as an in-person visit. The patient has to be located in Florida during the visit. That is why CorePhia can only see patients who are in the state.",
        ],
      },
      {
        h: "When is an in-person visit better?",
        body: [
          "Some people simply prefer to meet face to face, especially for a first visit. An in-person visit can also make sense when your provider wants to examine you. You do not have to pick one for good: many patients mix the two.",
        ],
      },
      {
        h: "What do you need for an online visit?",
        body: [
          [
            "A phone, tablet or computer with a camera.",
            "A quiet, private spot with a steady internet connection.",
            "A list of the medications and supplements you take.",
            "Your own scale at home, if you have one, so you can track your weight between visits.",
          ],
        ],
      },
      {
        h: "Who can use it?",
        body: [
          "Adults 18 or older who are located in Florida. You do not need to live near Tampa to join CorePhia, and the program is the same whether your visits are online or in person.",
        ],
      },
    ],
    sources: [
      {
        name: "Florida Statutes, section 456.47: Use of telehealth to provide services",
        url: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0400-0499/0456/Sections/0456.47.html",
      },
    ],
  },
  {
    slug: "weight-loss-after-menopause",
    published: "2026-11-26",
    reviewed: false,
    program: "medical-care",
    name: "Why is it harder to lose weight after menopause?",
    title: "Weight Loss After Menopause | CorePhia, Florida",
    description:
      "Why weight often shifts around menopause, what helps, and why strength training and sleep matter more than eating less.",
    intro:
      "Many women find that the habits that used to keep their weight steady stop working around menopause. That is common, and it is not a lack of willpower. Your body is changing, so the plan has to change with it.",
    sections: [
      {
        h: "What changes around menopause?",
        body: [
          "Hormone levels shift, and many women notice weight moving toward the middle of the body. Muscle tends to decline with age, and muscle is a big part of how many calories you burn. Hot flashes and night sweats can also break up sleep, and short sleep makes hunger harder to manage.",
        ],
      },
      {
        h: "Does eating less still work?",
        body: [
          "Cutting food hard often backfires. It is hard to keep up for long, and it can leave you hungry and tired. A better aim is meals with enough protein and fiber that you can keep eating for months, built around the food you already like.",
        ],
      },
      {
        h: "Why does strength training matter so much?",
        body: [
          "Strength training helps you keep and build muscle, which supports your metabolism and your bones. The U.S. Physical Activity Guidelines recommend muscle-strengthening activity on at least two days a week for adults. If you are new to it, start light and build up slowly.",
        ],
      },
      {
        h: "What else should you look at?",
        body: [
          [
            "Sleep: if night symptoms wake you, tell your provider. Better sleep makes everything else easier.",
            "Your medications: some can affect weight, so bring a full list to your visit.",
            "Other health changes: thyroid problems and blood sugar changes become more common with age, and a provider can check for them.",
          ],
        ],
      },
      {
        h: "How can a provider help?",
        body: [
          "A provider looks at your whole picture: your symptoms, your history, your labs if needed, and what you have tried. At CorePhia that means a meal plan from a dietitian, an exercise plan with strength work built in, and regular follow-ups. Medication is part of the plan only if your provider decides it is clinically appropriate.",
        ],
      },
    ],
    sources: [
      { name: "MedlinePlus: Menopause", url: "https://medlineplus.gov/menopause.html" },
      {
        name: "Physical Activity Guidelines for Americans",
        url: "https://odphp.health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines",
      },
      {
        name: "NIDDK: Factors affecting weight and health",
        url: "https://www.niddk.nih.gov/health-information/weight-management/adult-overweight-obesity/factors-affecting-weight-health",
      },
    ],
  },
  {
    slug: "how-to-keep-weight-off",
    published: "2026-11-26",
    reviewed: false,
    program: "follow-ups",
    name: "How do you keep weight off after losing it?",
    title: "How to Keep Weight Off After Losing It | CorePhia",
    description:
      "Why weight comes back for so many people, and the habits that help you keep it off: tracking, movement, follow-ups and a plan for slips.",
    intro:
      "Losing weight and keeping it off are two different jobs. The second one lasts longer, so it needs a plan of its own, not just the end of a diet.",
    sections: [
      {
        h: "Why does weight come back?",
        body: [
          "Most of the time it is not one big mistake. Old routines return slowly: portions grow, workouts get skipped, weigh-ins stop. A diet that was too strict to live with also tends to end all at once, and the weight comes back with the old habits.",
        ],
      },
      {
        h: "What habits help you keep it off?",
        body: [
          [
            "Keep eating the way that got you here, with a little more room. If the plan only worked because it was extreme, it will not hold.",
            "Stay active. The U.S. Physical Activity Guidelines suggest at least 150 minutes of moderate activity a week plus strength training twice a week, and more activity helps many people hold their weight.",
            "Weigh yourself regularly, so a small gain gets noticed while it is still small.",
            "Protect your sleep and plan for stressful weeks, which are when routines slip.",
          ],
        ],
      },
      {
        h: "What should you do after a slip?",
        body: [
          "Expect slips: holidays, travel, illness and busy months happen to everyone. What matters is getting back to the plan at the next meal, not the next Monday. If a few pounds come back, treat it as information about what changed, not as failure.",
        ],
      },
      {
        h: "Why do follow-ups still matter?",
        body: [
          "Checking in with your care team keeps you accountable and catches problems early. Your provider and dietitian can adjust the plan as your life changes, so it keeps fitting.",
        ],
      },
    ],
    sources: [
      {
        name: "NIDDK: Healthy eating and physical activity for life",
        url: "https://www.niddk.nih.gov/health-information/weight-management/healthy-eating-physical-activity-for-life",
      },
      {
        name: "Physical Activity Guidelines for Americans",
        url: "https://odphp.health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines",
      },
    ],
  },
  {
    slug: "lab-tests-for-weight-loss",
    published: "2026-11-26",
    reviewed: false,
    program: "medical-care",
    name: "Do you need lab tests before starting a weight loss program?",
    title: "Lab Tests Before a Weight Loss Program | CorePhia",
    description:
      "Which lab tests a provider may order before or during a weight loss program, what they look for, and why not everyone needs the same ones.",
    intro:
      "Not always, but often. Lab tests can show health problems that affect your weight or change which plan is safe for you. Your provider decides which ones you need based on your history.",
    sections: [
      {
        h: "Why would a provider order labs?",
        body: [
          "Some conditions make weight harder to lose or change how a plan should be built. Labs give your provider a starting point to compare against later, and they help decide whether a treatment is safe for you.",
        ],
      },
      {
        h: "Which tests are common?",
        body: [
          [
            "Thyroid tests: an underactive thyroid can slow your metabolism and cause weight gain.",
            "Hemoglobin A1C: shows your average blood sugar over the past few months and can find prediabetes or diabetes.",
            "Cholesterol levels: a lipid panel checks your heart health.",
            "Other tests, such as kidney and liver function, depending on your history and any treatment your provider is considering.",
          ],
        ],
      },
      {
        h: "Does everyone get the same tests?",
        body: [
          "No. If you had recent labs from your regular doctor, those may be enough. Your provider looks at your age, your conditions, your medications and your family history before ordering anything.",
        ],
      },
      {
        h: "Are labs included at CorePhia?",
        body: [
          "The Core Complete plan includes advanced lab testing twice a year. On either plan, your provider will tell you which tests make sense for you.",
        ],
      },
    ],
    sources: [
      { name: "MedlinePlus: Thyroid tests", url: "https://medlineplus.gov/thyroidtests.html" },
      { name: "MedlinePlus: Hemoglobin A1C test", url: "https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/" },
      { name: "MedlinePlus: Cholesterol levels", url: "https://medlineplus.gov/lab-tests/cholesterol-levels/" },
    ],
  },
  {
    slug: "dietitian-vs-nutritionist",
    published: "2026-11-26",
    reviewed: false,
    program: "dietitian-services",
    name: "What is the difference between a dietitian and a nutritionist?",
    title: "Dietitian vs Nutritionist | CorePhia",
    description:
      "What a registered dietitian's credential means, how it differs from the title nutritionist, and why it matters in a medical weight loss program.",
    intro:
      "A registered dietitian has a specific, regulated credential. The word nutritionist is broader, and what it means depends on who is using it. For a medical weight loss plan, that difference matters.",
    sections: [
      {
        h: "What does a registered dietitian have to do?",
        body: [
          "A registered dietitian nutritionist (RDN) holds a credential from the Commission on Dietetic Registration. Earning it takes a degree, supervised practice, and a national exam, and keeping it requires continuing education. Many states also license dietitians.",
        ],
      },
      {
        h: "What about a nutritionist?",
        body: [
          "Some nutritionists have strong training. But in many places the title itself does not require a set education or exam, so it can mean very different things from one person to the next. If you are not sure, ask what credential someone holds.",
        ],
      },
      {
        h: "Why does it matter for weight loss?",
        body: [
          "A medical weight loss plan often involves health conditions like diabetes, high blood pressure or kidney disease, and medications that interact with food. A registered dietitian is trained to build meal plans around those, working alongside your provider.",
        ],
      },
      {
        h: "Who builds your meal plan at CorePhia?",
        body: [
          "A registered dietitian handles the nutrition side of your program. Your meal plan is built around how you already eat, your health and your goals, and it changes at follow-ups as you progress.",
        ],
      },
    ],
    sources: [
      { name: "Commission on Dietetic Registration", url: "https://www.cdrnet.org/" },
      { name: "Academy of Nutrition and Dietetics", url: "https://www.eatright.org/" },
    ],
  },
]
