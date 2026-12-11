// ==UserScript==
// @name         Sales Demo Coach
// @namespace    https://github.com/andrewsmalley-code/sales-demo-coach
// @version      0.12.2
// @description  Plan a Storable Edge demo around what the prospect needs, then run it from a side panel that sits beside Edge (facility and Corporate level), with optional highlights on the Edge page.
// @author       Sales Enablement
// @match        https://www.storedgefms.com/*
// @match        https://enterprise.storedge.com/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @updateURL    https://raw.githubusercontent.com/andrewsmalley-code/sales-demo-coach/main/sales-demo-coach.user.js
// @downloadURL  https://raw.githubusercontent.com/andrewsmalley-code/sales-demo-coach/main/sales-demo-coach.user.js
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) {            // inside a frame: only report which page this is, so the side panel can follow Edge between sites
    if (window.name === "edgeCoachFrame") { try { window.parent.postMessage({ edgeCoach: 1, href: location.href }, "*"); } catch (e) {} }
    return;
  }
  if (window.__edgeDemoCoach) return;          // guard against double injection
  window.__edgeDemoCoach = true;

  /* =====================================================================
   *  CONTENT  (sales enablement edits this section)
   *  Each block is one demo moment. `needs` = which prospect needs it answers.
   *  `after` = blocks that should come first when both are in the plan.
   *  Each step is [text, target]. Target is one of:
   *    {n:"NAV LABEL"}                       left navigation item
   *    {s:"css selector", l:"label"}         any element
   *    {b:"Button text"}                     any button or link by its text
   *    {t:"Visible text"}                    any element whose text is exactly this (tabs, tiles, headings)
   *    null                                  no highlight, rep does it by hand
   *  A step can carry a third value, "facility" or "corp": the step is skipped automatically when the rep is already on the other site.
   *  A block can set at:"corp" (Corporate level), at:"both", or nothing (facility level).
   * ===================================================================== */
  var NEEDS = [
    { id: "lead",   label: "Fill more units" },
    { id: "deliq",  label: "Cut delinquency" },
    { id: "pay",    label: "Get paid on time" },
    { id: "report", label: "Visibility and reporting" },
    { id: "multi",  label: "Control many facilities" },
    { id: "rev",    label: "Revenue and pricing" },
    { id: "staff",  label: "Faster staff training" },
    { id: "paper",  label: "Paperless leasing" },
    { id: "retail", label: "Retail and add-on sales" },
    { id: "switch", label: "Switching from another system" }
  ];
  var PRESETS = [
    { label: "Single-site independent", needs: ["lead", "pay", "staff"] },
    { label: "Regional operator",       needs: ["multi", "report", "deliq", "rev"] },
    { label: "Switching systems",       needs: ["switch", "staff", "paper", "lead"] },
    { label: "Past-due problem",        needs: ["deliq", "pay", "report"] }
  ];
  // Targets reused by the Corporate-level blocks
  var CORP_BTN = { s: ".corporate-link", l: "Corporate button" };
  var CORP_SETTINGS = { s: 'a[href$="/settings"] i.icon', l: "Settings icon in the left rail" };
  function tab(name) { return { t: name, l: name + " tab" }; }
  function tile(name) { return { t: name, l: name }; }
  var ELLIPSIS = { b: "additional actions", l: "the ... menu at the top" };
  var NAVBAR = { s: "#main-navbar", l: "the left menu" };
  function railIcon(path, label) { return { s: 'a[href$="/' + path + '"] i.icon', l: label }; }
  function tabA(name) { return { t: name, g: "a", l: name + " tab" }; }
  function th(name) { return { t: name, g: "th", l: name + " column" }; }

  var BLOCKS = [
    { id: "dash", title: "The dashboard", mins: 4, core: true, needs: [], after: [], base: 0,
      why: "Set the frame before any detail: one screen that shows leads, tenants, occupancy and past due together. The prospect sees their own morning routine in it.",
      steps: [
        ["Start on the Dash tab.", { n: "DASH" }],
        ["Look at the four tiles across the top: open leads, tenants, occupancy and past due.", { t: "Leads", g: "h2", u: 3, l: "the four tiles" }],
        ["Scroll down to Lead Activity to show what happened with leads today.", { t: "Lead Activity", g: "h2", u: 2, l: "Lead Activity" }],
        ["Then Unit Activity, for moves, transfers and changes to units.", { t: "Unit Activity", g: "h2", u: 2, l: "Unit Activity" }],
        ["Say which tabs you will visit next, using the left menu.", NAVBAR]],
      say: "This is the first thing a manager sees each morning. Leads, occupancy and who is behind on rent, all on one page. I will show you the parts that matter most to you.",
      ask: "What do you look at first each morning today, and where do you look it up?",
      watch: "Do not read demo numbers out as if they were real. Do not linger. Two to four minutes, then move on.",
      guide: "The Dash Tab" },

    { id: "tasks", title: "The task list", mins: 4, needs: ["staff", "lead"], after: ["dash"], base: 10,
      why: "Shows how a new employee knows what to do next without being told. This answers a training and turnover worry.",
      steps: [
        ["Open the Task List from the tab on the right edge of the page.", { s: "#task-list-tab", l: "Task List tab" }],
        ["Show the list of tasks and how they are grouped.", { s: "#facility_task_list", l: "the Task List" }],
        ["Show how a new task is added with Add task.", { b: "Add task", l: "Add task button" }]],
      say: "Instead of memorising a checklist, your team works from a list the system builds for them. A new hire can start on day one and see what needs doing.",
      ask: "How long does it take today before a new hire can run the office alone?",
      watch: "Keep it to the task list. Resist opening every task type.",
      guide: "The Task List" },

    { id: "leads", title: "Leads to reservation", mins: 6, needs: ["lead"], after: ["dash"], base: 20,
      why: "Revenue starts with the inquiry. Show that no phone call, web lead or walk-in gets lost between first contact and a reserved unit.",
      steps: [
        ["Open the Leads tab.", { n: "LEADS" }],
        ["Point to the Source column to show where each lead came from.", th("Source")],
        ["Point to Complete Move-In, which turns a ready lead into a move-in.", [{ b: "Complete Move-In", l: "Complete Move-In button" }, { b: "Open", l: "Open button" }]],
        ["Open the Future Move-Ins tab for move-ins booked ahead of time.", tabA("Future Move-Ins")],
        ["Open a lead to show its details and history.", { s: "table tbody a[class*='link-']", l: "a lead's name" }]],
      say: "Every call, web inquiry and walk-in lands here. Your team can see who needs a follow-up and turn a lead into a reservation without retyping anything.",
      ask: "How many inquiries do you get in a week, and how do you track which ones turned into rentals?",
      watch: "Stay on one lead. Do not start a move-in yet. That is the next block.",
      guide: "Leads, Reservations, or Move-in" },

    { id: "movein", title: "Move-in", mins: 7, needs: ["lead", "paper", "switch", "staff"], after: ["leads"], base: 30,
      why: "The move-in is where the prospect judges whether the software saves time. Show how rent, fees, the lease and the first payment all happen in one flow.",
      steps: [
        ["Click + Tenant at the top to start.", { s: ".add-leads-button", l: "+ Tenant button" }],
        ["Type the tenant's name, or choose a lead or an in-progress move-in from the lists.", { s: "#tenant_name", l: "the Tenant name box" }],
        ["Fill in the Tenant Information section.", { t: "Tenant Information", g: "h3", l: "Tenant Information" }],
        ["Scroll to Billing / Gate Access to set how they pay and get in.", { t: "Billing / Gate Access", g: "h3", l: "Billing / Gate Access" }],
        ["Then Insurance / Services for protection and extras.", { t: "Insurance / Services", g: "h3", l: "Insurance / Services" }],
        ["Click Next to move on to the lease and the first payment.", { s: "#move-in-submit-button", l: "Next button" }]],
      say: "This is the moment your customer is standing at the counter. Everything happens in one flow: the unit, the charges, the lease and the first payment.",
      ask: "How long does a move-in take at the counter today?",
      watch: "Use a demo tenant. Say the flow is the same for a reservation. Do not wander into settings.",
      guide: "Leads, Reservations, or Move-in" },

    { id: "docs", title: "Documents and e-sign", mins: 5, needs: ["paper"], after: ["movein"], base: 40,
      why: "Answers the paperless question: where signed leases live and how fast staff can find one.",
      steps: [
        ["Open the Tenants tab.", { n: "TENANTS" }],
        ["Open a tenant by clicking their name.", { s: "table tbody a[class*='link-']", l: "a tenant's name" }],
        ["Open the Documents tab on the tenant.", tabA("Documents")],
        ["Point to Send Document, which sends a file for signature.", { b: "Send Document", l: "Send Document button" }],
        ["Point to Upload for adding a signed or scanned file.", { s: "button.add-attach.file-attach", l: "Upload button" }]],
      say: "No filing cabinet. Every signed document sits on the tenant record, so anyone on your team can find it in seconds.",
      ask: "Where do your signed leases live today, and how often does someone have to go find one?",
      watch: "Confirm in your demo environment which document features are switched on before you promise them.",
      guide: "The Documents Tab" },

    { id: "payment", title: "Taking a payment", mins: 4, needs: ["pay", "staff", "deliq"], after: ["dash"], base: 50,
      why: "Shows the fastest path to collecting money from any screen, and how little training it takes.",
      steps: [
        ["Click $ Payment at the top.", { s: ".payment-button", l: "$ Payment button" }],
        ["Search by tenant name or unit, then pick the tenant.", { s: ".popover-content input.tt-input", l: "the tenant search box" }],
        ["Choose the amount: current balance, current plus upcoming, or another amount.", { t: "Current Balance Due", l: "the amount choices" }],
        ["Choose how they pay: card reader, card, cash or check.", { t: "Select new payment method", l: "Select new payment method" }],
        ["Stop before Process Payment, unless this is a demo tenant.", [{ s: "input.pay-button", l: "Process Payment button" }, { b: "Process Payment", l: "Process Payment button" }]]],
      say: "A payment is one button from anywhere in the system. Your staff pick the tenant, pick the amount, pick how they paid, and they are done.",
      ask: "How many ways do tenants pay you today, and which one causes the most work?",
      watch: "Stop before Process Payment unless you are using a demo tenant on purpose.",
      guide: "How to Process a Payment" },

    { id: "autopay", title: "Autopay", mins: 5, needs: ["pay", "deliq"], after: ["payment"], base: 60,
      why: "Autopay is the cheapest way to cut late rent. Show how simple it is to enrol a tenant at move-in or later.",
      steps: [
        ["Open the Billing tab.", { n: "BILLING" }],
        ["Open the Autopay tab.", tabA("Autopay")],
        ["Point to Run Payments, which collects the day's autopay.", { s: "#create-autopay-batch", l: "Run Payments button" }],
        ["Point to the Failed filter to see charges that did not go through.", { t: "Failed", g: "a", l: "the Failed filter" }],
        ["Open a tenant from the list to see how autopay is set up.", { s: "table tbody a[class*='link-']", l: "a tenant's name" }],
        ["Open the Payment Methods tab on the tenant.", tabA("Payment Methods")]],
      say: "The best collection call is the one you never make. When a tenant is on autopay, rent arrives on its own.",
      ask: "What share of your tenants pay automatically today?",
      watch: "Do not quote an enrolment rate you cannot back up. Use customer stories your team has approved.",
      guide: "How to set up auto-pay" },

    { id: "pastdue", title: "Past due and delinquency", mins: 6, needs: ["deliq", "report"], after: ["dash"], base: 70,
      why: "Shows that delinquency is a managed process with steps and dates, not a spreadsheet someone updates on Fridays.",
      steps: [
        ["Open the Past Due tab.", { n: "PAST DUE" }],
        ["Point to Days Past Due, which sorts tenants by how late they are.", th("Days Past Due")],
        ["Point to the Status column to show where each account is in the process.", th("Status")],
        ["Point to Pay, which takes a payment right from this list.", { b: "Pay", l: "Pay button" }],
        ["Open the Tasks tab, where the delinquency steps are listed.", tabA("Tasks")]],
      say: "You can see exactly how late everyone is, and the schedule moves each account to the next step on the right day. Your team stops chasing and starts following a process.",
      ask: "How do you handle a tenant who is 30 days behind today, and who owns it?",
      watch: "Be careful with tone. Many owners feel guilty about collections. Frame it as consistency, not aggression.",
      guide: "Delinquency Schedule Transfers" },

    { id: "reports", at: "both", title: "Reports and scheduled reports", mins: 5, needs: ["report", "multi"], after: ["dash"], base: 80,
      why: "Owners buy visibility. Show that the numbers they need come to them without anyone building a spreadsheet.",
      steps: [
        ["Open the Reports tab.", { n: "REPORTS" }],
        ["Open a report group, for example Financial.", { t: "Financial", g: "a", l: "the Financial group" }],
        ["Point out the other groups: Insurance, Management, Merchandise and Occupancy.", { t: "Occupancy", g: "a", l: "the report groups" }],
        ["Scheduled reports live at Corporate level. Click Corporate at the top.", CORP_BTN, "facility"],
        ["Open Reports in the Corporate left rail.", railIcon("reports", "Reports icon in the left rail")],
        ["Open the Scheduled Reports tab to show reports arriving by email.", tabA("Scheduled Reports")]],
      say: "You pick the report once, choose who gets it and when, and it arrives. You do not need to log in to know how the business is doing.",
      ask: "Which three numbers do you want in front of you every week?",
      watch: "Ask for the three numbers first, then pick the report that matches. A generic report tour loses the room.",
      guide: "How to schedule reports" },

    { id: "corp", at: "both", title: "Many facilities, one view", mins: 6, needs: ["multi", "report"], after: ["dash"], base: 90,
      why: "For operators with more than one site: show how to move between facilities and see the whole portfolio in one place.",
      steps: [
        ["Use Switch Facility to jump to another site.", { s: ".switch-facilities-button", l: "Switch Facility button" }, "facility"],
        ["Click Corporate to open the portfolio view.", CORP_BTN, "facility"],
        ["Look at the Facilities list: every site and its address in one place.", { s: "input[placeholder^='Search by facility']", l: "the facility search box" }],
        ["Switch to Map View to see the sites on a map.", tabA("Map View")],
        ["Point out the left rail: Facilities, Reports, Account, Tasks, Activity Log and Settings.", { s: "nav.menu", l: "the left rail" }]],
      say: "Whether you have two facilities or two hundred, you work from one login. You decide what each person can see and do.",
      ask: "How many sites do you run, and who needs to see all of them?",
      watch: "Corporate opens a different Edge site. Check which corporate features the prospect's plan includes before showing them.",
      guide: "Create Corporate Users and Roles" },

    { id: "pricing", title: "Pricing and yield", mins: 6, needs: ["rev"], after: ["dash"], base: 100,
      why: "Shows how rates can change with demand instead of staying fixed for years. This is where the software pays for itself.",
      steps: [
        ["Open Yield Mgmt.", { n: "YIELD MGMT" }],
        ["Point to Unoccupied Units, where each size has its own rate plan.", tabA("Unoccupied Units")],
        ["Point to Edit, which opens the rates for a unit size.", { t: "Edit", g: "a", l: "Edit link" }],
        ["For tiered pricing, open the Units tab.", { n: "UNITS" }],
        ["Open the Tiered Pricing tab.", tabA("Tiered Pricing")],
        ["Point to the Tier and Rate columns.", th("Tier")]],
      say: "Your rates should follow demand. Here you group units, set tiers, and let the system apply them, so you stop leaving money on the table.",
      ask: "When did you last change your street rates, and how did you decide?",
      watch: "Pricing advice is a strategy conversation. Show the tool and offer a follow-up with the revenue team.",
      guide: "Adding Units to Tiered Pricing" },

    { id: "retail", title: "Retail and add-on sales", mins: 4, needs: ["retail"], after: ["payment"], base: 110,
      why: "Locks, boxes and tenant protection are extra revenue on every move-in. Show how they are sold and tracked.",
      steps: [
        ["Open the ... menu at the top.", ELLIPSIS],
        ["Hover over RETAIL to open its menu.", { b: "RETAIL", l: "RETAIL" }],
        ["Choose Purchase.", { b: "Purchase", l: "Purchase" }],
        ["Search for the tenant buying.", { s: "#tenant_or_unit", l: "the tenant search box" }],
        ["Add the items they are buying.", { s: "a.chosen-single", l: "Add additional items" }],
        ["Choose how they pay.", { t: "Select new payment method", l: "Select new payment method" }],
        ["To show protection plans, open the Insurance tab.", { n: "INSURANCE" }],
        ["Point to the Insurance Status filter to find tenants without cover.", { t: "Insurance Status", g: "a", l: "the Insurance Status filter" }]],
      say: "Every move-in is a chance to sell a lock, boxes or protection. Your staff add them in the same flow, and you can see what you earn.",
      ask: "What do you sell at the counter today besides rent?",
      watch: "Confirm which products and protection options are live for this prospect's region.",
      guide: "Retail Sales" },

    { id: "map", title: "Facility map", mins: 4, needs: ["switch", "staff"], after: ["dash"], base: 120,
      why: "A picture of the facility makes the software feel familiar fast. It also helps a switching prospect picture their own site in it.",
      steps: [
        ["Open the Units tab.", { n: "UNITS" }],
        ["Point to the Facility Map tab, a picture of the site.", tabA("Facility Map")],
        ["Point to the Status filter to show vacant, rented and reserved units.", { t: "Status", g: "a", l: "the Status filter" }],
        ["Open Walk Through, a checklist view for walking the site.", tabA("Walk Through")]],
      say: "Your site, drawn the way it really looks. Your team can see what is rented, what is vacant and what is reserved at a glance.",
      ask: "How accurate is your current unit list, and who keeps it up to date?",
      watch: "Do not promise a map build timeline. That is a services conversation.",
      guide: "Facility Map Builder" },

    { id: "moveout", title: "Move-out", mins: 5, needs: ["staff", "rev"], after: ["movein"], base: 130,
      why: "Shows that ending a rental is as clean as starting one: final balance, refund or charge, and the unit goes back on the market.",
      steps: [
        ["Open the ... menu at the top.", ELLIPSIS],
        ["Choose MOVE-OUT.", { b: "MOVE-OUT", l: "MOVE-OUT" }],
        ["Type the tenant or the unit.", { s: "#tenant_or_unit", l: "the tenant or unit box" }],
        ["Choose the move-out reason.", { s: "#move_out_unit_event_move_out_reason_id", l: "the reason list" }],
        ["Choose Schedule for a future date, or Move out now.", { s: "#schedule-button", l: "Schedule button" }],
        ["Point to Scheduled Move-outs, which lists the ones already booked.", { t: "Scheduled Move-outs", g: "h4", l: "Scheduled Move-outs" }]],
      say: "A move-out is no longer the messy part of the day. The final balance is clear and the unit is ready to rent again right away.",
      ask: "What happens to a unit between the day a tenant leaves and the day it is rented again?",
      watch: "Demo tenants only. Stop before confirming a move-out on a record you want to keep.",
      guide: "Move-outs" },

    { id: "close", title: "Close the day", mins: 4, needs: ["report", "multi", "switch"], after: ["payment"], base: 140,
      why: "Answers the owner's and bookkeeper's question: does the cash reconcile at the end of every day?",
      steps: [
        ["Open the ... menu at the top.", ELLIPSIS],
        ["Choose CLOSE DAY.", { b: "CLOSE DAY", l: "CLOSE DAY" }],
        ["Count each kind of payment, starting with Cash.", { t: "Cash amount", g: "label", l: "Cash amount" }],
        ["Compare the Total with what the system expects.", { t: "Total amount", g: "label", l: "Total amount" }],
        ["Point to Close Day, which finishes the day. Do not click it in the demo facility.", { s: "input[value^='Close Day']", l: "Close Day button" }]],
      say: "At the end of the day your manager closes out, and the numbers match what came in. Your bookkeeper stops asking for a recount.",
      ask: "How long does end-of-day take today, and who checks it?",
      watch: "Keep it short. This is a trust builder, not a feature tour. Do not actually close the day in the demo facility.",
      guide: "Close the day" },

    /* ---------- Corporate level (the Corporate site: left rail with Facilities, Reports, Account, Tasks, Activity Log, Settings) ---------- */
    { id: "corpusers", at: "corp", title: "Users, roles and API access", mins: 6, needs: ["multi", "staff"], after: ["corp"], base: 150,
      why: "Owners worry about who can see and change what. Show that every person gets only the access their job needs, set once for the whole company.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Under User Management, open Users to show who has access.", tile("Users")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open Roles to show how a role limits what a person can do.", tile("Roles")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Point to API, which lets other systems connect.", tile("API")]],
      say: "You set up your people once, here. A manager at one site sees only that site. Your regional lead sees all of them. And nobody changes prices unless their role says they can.",
      ask: "Who on your team should be able to change prices or see financials, and who should not?",
      watch: "Use demo users only. Never open a real person's record in front of a prospect.",
      guide: "Create Corporate Users and Roles" },

    { id: "corpfac", at: "corp", title: "Facility groups and features", mins: 5, needs: ["multi", "report"], after: ["corp"], base: 160,
      why: "Shows how a growing operator organises many sites: groups for reporting and rules, and features switched on per facility.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Under Facility, open Facility Groups to show how sites are grouped.", tile("Facility Groups")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open Facility Features to show what can be switched on per site.", tile("Facility Features")]],
      say: "Group your facilities the way you run them, by region or by manager. Rules and reports then follow the group. When you buy a new site, it joins a group and is ready.",
      ask: "How do you group your facilities today, and who is responsible for each group?",
      watch: "Only turn a feature on or off in a demo facility, never in one a prospect's data lives in.",
      guide: "Navigate from UP to Facility" },

    { id: "corpdelinq", at: "corp", title: "Delinquency schedules", mins: 5, needs: ["deliq"], after: ["corp"], base: 170,
      why: "Delinquency rules are set once and apply across facilities. Show that late-rent steps run on a schedule your company controls.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Software Settings tab.", tab("Software Settings")],
        ["Under Delinquency, open Schedule Sets.", tile("Schedule Sets")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Software Settings tab again.", tab("Software Settings")],
        ["Open Transfer History to show what moved and when.", tile("Transfer History")]],
      say: "This is where your late-rent rules live. Day 5 a reminder, day 15 a letter, day 30 a lien notice, whatever your policy is. Set it once and every facility follows it.",
      ask: "What is your policy today for a tenant who is 30 days behind, and does every manager follow it the same way?",
      watch: "Schedules affect real tenants. Show them, do not edit them, even in the demo facility.",
      guide: "Delinquency Schedule Transfers" },

    { id: "corppricing", at: "corp", title: "Tiered pricing and promotions", mins: 5, needs: ["rev"], after: ["corp"], base: 180,
      why: "Shows where pricing rules and promotions are managed for the whole company, and how rates reach online channels.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Software Settings tab.", tab("Software Settings")],
        ["Under Unit / Rental Management, open Tiered Pricing.", tile("Tiered Pricing")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Software Settings tab again.", tab("Software Settings")],
        ["Under Rates and Promos, open Rental Promotions.", tile("Rental Promotions")]],
      say: "Your pricing is a company decision, so it lives at company level. Set the tiers here, add a promotion for the slow season, and the rates update everywhere you list units.",
      ask: "Who decides your rates today, and how long does it take for a change to reach every facility and website?",
      watch: "Do not suggest specific prices. Show the tool and offer a follow-up with the revenue team.",
      guide: "Adding Units to Tiered Pricing" },

    { id: "corpbilling", at: "corp", title: "Billing setup: fees, tax and retail items", mins: 5, needs: ["pay", "retail", "switch"], after: ["corp"], base: 190,
      why: "Shows how simple it is to set the money rules once: fees, tax rates, retail items and refund rules. This also answers the question of what moving over involves.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Software Settings tab.", tab("Software Settings")],
        ["Under Billing, open Fees.", tile("Fees")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Software Settings tab again.", tab("Software Settings")],
        ["Open Retail Items to show what is sold at the counter.", tile("Retail Items")]],
      say: "Fees, taxes and the products you sell are all set here. When your office takes a payment or sells a lock, the right amounts are already in place.",
      ask: "How many different fees and tax rules do you manage today, and where are they written down?",
      watch: "Tax and account codes are sensitive. Show the page, do not read numbers aloud.",
      guide: "Retail Sales" },

    { id: "corpleads", at: "corp", title: "Lead setup", mins: 4, needs: ["lead"], after: ["corp"], base: 200,
      why: "Shows that lead tracking is set up to match how the company sells: sources, close reasons and the fields staff must fill in.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Software Settings tab.", tab("Software Settings")],
        ["Under Lead, open Lead Sources.", tile("Lead Sources")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Software Settings tab again.", tab("Software Settings")],
        ["Open Required Fields to show what staff must fill in.", tile("Required Fields")]],
      say: "You decide what counts as a lead source and why a lead was lost, so your reports tell you what is working. Required fields keep every office entering the same details.",
      ask: "Do you know today which marketing source brings your best tenants?",
      watch: "Keep it to setup. The lead workflow itself is in the Leads block.",
      guide: "The Leads Tab" },

    { id: "corpdocs", at: "corp", title: "Letters, emails and text templates", mins: 4, needs: ["paper", "deliq", "staff"], after: ["corp"], base: 210,
      why: "Shows that the messages tenants receive are written once, in your words, and reused by every facility.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Software Settings tab.", tab("Software Settings")],
        ["Under Documents, open Letters.", tile("Letters")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Software Settings tab again.", tab("Software Settings")],
        ["Open Emails to show the messages tenants receive.", tile("Emails")]],
      say: "Your late notices, welcome emails and text messages are written here once, in your voice. Every facility sends the same message and nobody has to find a template.",
      ask: "Who writes your tenant letters today, and how do the sites get the latest version?",
      watch: "Do not send anything from a template during the demo.",
      guide: "The Documents Tab" },

    { id: "corponline", at: "corp", title: "Online move-ins and tenant portal", mins: 5, needs: ["lead", "pay", "paper"], after: ["corp"], base: 220,
      why: "Shows how customers can rent and pay without calling or visiting, and how the company controls that experience.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Settings in the left rail.", CORP_SETTINGS],
        ["Open the Rental Center Settings tab.", tab("Rental Center Settings")],
        ["Open Online Move-Ins and show what can be set.", tile("Online Move-Ins")],
        ["Click Settings in the left rail to go back.", CORP_SETTINGS],
        ["Open the Rental Center Settings tab again.", tab("Rental Center Settings")],
        ["Open Tenant Portal and show what tenants can do for themselves.", tile("Tenant Portal")]],
      say: "A customer can reserve, rent and pay from their phone at 10 at night, and your team arrives to a finished move-in. Tenants manage their own account in the portal, which means fewer calls to your office.",
      ask: "What share of your inquiries come outside office hours today?",
      watch: "Check which online features are live for this prospect's plan before you describe them.",
      guide: "Enable Future Move-Ins" },

    { id: "corpactivity", at: "corp", title: "Activity log", mins: 4, needs: ["report", "multi", "staff"], after: ["corp"], base: 230,
      why: "Gives owners accountability: a record of what happened across the company, by whom and when.",
      steps: [
        ["Click Corporate at the top to leave the facility.", CORP_BTN, "facility"],
        ["Open Activity Log in the left rail.", railIcon("activity-logs", "Activity Log icon in the left rail")],
        ["Point to All Action Types to narrow the log by what happened.", { b: "All Action Types", l: "the action type filter" }],
        ["Point to All Users to narrow it to one person.", { b: "All Users", l: "the user filter" }],
        ["Point to the Date & Time column to show when each thing happened.", th("Date & Time (EST)")]],
      say: "If a price changed or a record was edited, you can see who did it and when, across every facility. It is the answer to the question 'what happened here?'.",
      ask: "When something goes wrong at a site today, how do you find out who did what?",
      watch: "Use demo activity. Do not open entries that name real people.",
      guide: "Corporate Activity Log Walkthrough" }
  ];
  var LENGTHS = [30, 45, 60, 90];

  // Glean agents offered in the "Agents" tab. Each rep signs in to Glean as themselves; nothing here is a shared account.
  // Reps can add more in the panel (saved only in their own browser).
  var GLEAN_AGENTS = [
    { label: "Glean Assistant", url: "https://app.glean.com/chat" },
    { label: "Ask a Solutions Architect", url: "https://app.glean.com/chat/agents/5d2c99cec292483fba75975f0615a562" }
  ];

  // Practice calls: the coach writes a role-play prompt that the rep pastes into their own Claude or Gemini voice chat.
  // Nothing is sent anywhere by this script. Sales enablement can edit the lists below.
  var VOICE_APPS = [                    // the first one is the default
    { id: "glean", label: "Glean", url: "https://app.glean.com/chat" },
    { id: "claude", label: "Claude", url: "https://claude.ai/new" },
    { id: "gemini", label: "Gemini", url: "https://gemini.google.com/app" }
  ];
  var PRACTICE_ROLES = [
    { id: "owner1",   label: "Owner of one facility",     text: "the owner-operator of a single self-storage facility. You wear every hat, your time is short, and every dollar of software cost matters to you." },
    { id: "ownerN",   label: "Owner of a small group",    text: "the owner of a small group of self-storage facilities, somewhere between five and fifteen. You are growing and you want one view of the whole business." },
    { id: "regional", label: "Regional or district manager", text: "a regional manager responsible for several facilities. You care about consistency between sites, reports you can trust, and keeping managers on the same process." },
    { id: "manager",  label: "Facility manager",          text: "a facility manager who would use the software every day. You care about how many clicks things take, how fast a new hire can learn it, and whether it makes the counter easier." },
    { id: "finance",  label: "Controller or bookkeeper",  text: "the controller or bookkeeper. You care about reconciliation, end-of-day numbers, reports, and being able to trace every payment." }
  ];
  var PRACTICE_MOODS = [
    { id: "friendly",  label: "Friendly",  text: "Friendly and curious. You are easy to talk to and willing to be shown things." },
    { id: "neutral",   label: "Neutral",   text: "Polite but neutral. You are comparing options and give nothing away for free." },
    { id: "skeptical", label: "Skeptical", text: "Busy and skeptical. You have been let down by software before, you interrupt, and you push for specifics instead of general claims." }
  ];
  var PRACTICE_SCENARIOS = [
    { id: "demo",      label: "Full demo",              text: "This is a scheduled demo and I lead it. React to what I show. Every so often, ask a short question about something that matters to you." },
    { id: "discovery", label: "Discovery first",        text: "Start the call vague. Share details about your business only when I ask good open questions. If I jump into showing software before I understand what you need, say so." },
    { id: "objections", label: "Objection handling",    text: "After each topic, raise one realistic objection, such as cost, effort to switch, staff training, moving your data, or \"we already use something that works\". See whether I answer it well and tie it back to your priorities." },
    { id: "switching", label: "Switching from another system", text: "You use another system today and you are nervous about changing. Worry about data migration, downtime, retraining staff, and what you will lose." },
    { id: "short",     label: "Ten-minute pitch",       text: "You only have about ten minutes. If I wander, push me to get to the point. If I skip what matters to you, ask about it directly." }
  ];

  /* =====================================================================
   *  ENGINE
   * ===================================================================== */
  var BY = Object.create(null);
  function allBlocks() { return BLOCKS.concat((S && S.myBlocks) || []); }      // shared blocks, then the rep's own
  function reindex() { BY = Object.create(null); allBlocks().forEach(function (b) { BY[b.id] = b; }); }
  var NBY = Object.create(null); NEEDS.forEach(function (n) { NBY[n.id] = n; });

  var KEY = "edgeDemoCoach.state.v3";
  var ON_KEY = "edgeDemoCoach.on", NOTE_KEY = "edgeDemoCoach.note";     // per-tab switches (sessionStorage)
  var store = {
    get: function (k, d) { try { var v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { GM_setValue(k, v); } catch (e) {} }
  };

  var S = {
    view: "plan", name: "", needs: ["multi", "report", "deliq", "rev"], length: 45,
    plan: [], manual: false, idx: 0, step: 0, done: {}, elapsed: {},
    hlDock: true, hlPop: false, open: true, popped: false, panelW: 380,
    gleanSel: "", gleanAgents: [],
    myBlocks: [], saved: [], draft: null,
    prApp: "glean", prRole: "ownerN", prMood: "neutral", prScen: "demo", prSit: "", prName: false, prFb: true, pq: "", pqSig: ""
  };
  (function restore() {
    var saved = store.get(KEY, null);
    if (saved && typeof saved === "object") {
      Object.keys(S).forEach(function (k) { if (saved[k] !== undefined) S[k] = saved[k]; });
    }
    S.needs = (S.needs || []).filter(function (n) { return NBY[n]; });
    S.myBlocks = (Array.isArray(S.myBlocks) ? S.myBlocks : []).map(function (b) { return cleanBlock(b, true); }).filter(Boolean);
    S.saved = (Array.isArray(S.saved) ? S.saved : []).filter(function (d) { return d && typeof d.name === "string" && Array.isArray(d.plan); }).slice(0, 30);
    if (S.draft && typeof S.draft !== "object") S.draft = null;
    [["prApp", VOICE_APPS], ["prRole", PRACTICE_ROLES], ["prMood", PRACTICE_MOODS], ["prScen", PRACTICE_SCENARIOS]].forEach(function (p) {
      if (!p[1].some(function (o) { return o.id === S[p[0]]; })) S[p[0]] = p[1][0].id;
    });
    S.prSit = String(S.prSit || "").slice(0, 600); S.pq = typeof S.pq === "string" ? S.pq.slice(0, 20000) : "";
    reindex();
    S.plan = (S.plan || []).filter(function (b) { return BY[b]; });
  })();
  var T = { running: false, hidden: false, msg: "", sinceSave: 0,
    lib: { q: "", level: "all", need: "", open: {}, importing: false, msg: "" }, draftErr: "", picking: false, flash: null, sdMsg: "" };   // transient, never saved
  function save() { store.set(KEY, S); }

  /* ---------- plan building ---------- */
  function score(b) { var n = S.needs.length, t = 0; S.needs.forEach(function (id, i) { if (b.needs.indexOf(id) > -1) t += n - i; }); return t; }
  function matched(b) { return S.needs.filter(function (id) { return b.needs.indexOf(id) > -1; }); }
  function planMins() { return S.plan.reduce(function (a, id) { return a + BY[id].mins; }, 0); }
  function build() {
    var picked = allBlocks().filter(function (b) { return b.core || score(b) > 0; });
    var opener = picked.filter(function (b) { return b.core; });
    var rest = picked.filter(function (b) { return !b.core; });
    var total = function () { return opener.concat(rest).reduce(function (a, b) { return a + b.mins; }, 0); };
    var budget = S.length - Math.max(10, Math.round(S.length * 0.2));      // keep time for questions
    var low = rest.slice().sort(function (a, b) { return score(a) - score(b) || b.base - a.base; });
    while (total() > budget && low.length) { var d = low.shift(); rest.splice(rest.indexOf(d), 1); }
    rest.sort(function (a, b) { return score(b) - score(a) || a.base - b.base; });
    var inSet = {}; opener.concat(rest).forEach(function (b) { inSet[b.id] = true; });
    var out = [], placed = {};
    function place(b, guard) {
      if (placed[b.id]) return; guard = guard || {}; if (guard[b.id]) return; guard[b.id] = true;
      b.after.forEach(function (a) { if (inSet[a] && !placed[a]) place(BY[a], guard); });
      placed[b.id] = true; out.push(b.id);
    }
    opener.forEach(function (b) { place(b); }); rest.forEach(function (b) { place(b); });
    // Keep the Corporate-level blocks together so the rep crosses to Corporate once.
    // They follow the "Many facilities" block when it is in the plan, otherwise they close the demo.
    var inCorp = function (id) { return id === "corp" || BY[id].at === "corp"; };
    var cluster = out.filter(inCorp), others = out.filter(function (id) { return !inCorp(id); });
    if (cluster.length) {
      var at = out.indexOf("corp") > -1 ? out.filter(function (id, i) { return i < out.indexOf("corp") && !inCorp(id); }).length : others.length;
      out = others.slice(0, at).concat(cluster, others.slice(at));
    }
    S.plan = out; S.manual = false;
    S.idx = Math.min(S.idx, Math.max(0, S.plan.length - 1)); S.step = 0;
  }
  if (!S.plan.length) build();

  /* ---------- utilities ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function curBlock() { return BY[S.plan[S.idx]] || null; }
  function curSpec() {
    if (S.view !== "run") return null;
    var b = curBlock(); if (!b || !b.steps[S.step]) return null;
    return b.steps[S.step][1];
  }
  function specLabel(sp) { if (Array.isArray(sp)) sp = sp[0]; return sp.l || (sp.n ? sp.n + " in the left menu" : (sp.b || sp.t || "the picked item")); }

  /* =====================================================================
   *  HIGHLIGHT ENGINE  (finds elements inside the Edge frame, draws a ring over them)
   * ===================================================================== */
  var hl = { spec: null, el: null, found: false, scrolled: false, ring: null };
  function fdoc() { try { return frame ? frame.contentDocument : document; } catch (e) { return null; } }
  function vis(e) {
    var w = e.ownerDocument.defaultView, r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && w.getComputedStyle(e).visibility !== "hidden";
  }
  function resolve(sp) {                          // a target can be a list of alternatives: the first one found on screen wins
    try {
      if (Array.isArray(sp)) { for (var k = 0; k < sp.length; k++) { var found = resolveOne(sp[k]); if (found) return found; } return null; }
      return resolveOne(sp);
    } catch (e) { return null; }
  }
  function resolveOne(sp) {
    var el = resolveRaw(sp); if (!el) return null;
    for (var u = (sp.u | 0); u > 0 && el.parentElement; u--) el = el.parentElement;       // u: go up to the card or section around it
    return el;
  }
  function textOf(e) { return (e.innerText || e.value || e.getAttribute("aria-label") || e.title || "").trim().replace(/\s+/g, " "); }
  function resolveRaw(sp) {
    var d = fdoc(); if (!sp || !d) return null;
    var list, i, e;
    if (sp.s) { list = d.querySelectorAll(sp.s); for (i = 0; i < list.length; i++) if (vis(list[i])) return list[i]; return null; }
    if (sp.t) {                                       // any element whose text is exactly this; g limits it to one kind of tag; the deepest match wins
      var wantT = sp.t.toUpperCase(), best = null;
      list = d.querySelectorAll(sp.g || "a,button,li,span,div,h1,h2,h3,h4,label,th,[role=tab],[role=button]");
      for (i = 0; i < list.length; i++) {
        e = list[i]; if (e.textContent.length > 80) continue;                        // cheap filter before any layout work
        if (textOf(e).toUpperCase() !== wantT || !vis(e)) continue;
        if (!best || best.contains(e)) best = e;
      }
      return best;
    }
    var want = (sp.n || sp.b || "").toUpperCase();
    list = d.querySelectorAll(sp.n ? "a" : (sp.g || "a,button,[role=button],input[type=submit],input[type=button]"));
    for (i = 0; i < list.length; i++) {
      e = list[i]; if (!vis(e)) continue;
      if (textOf(e).toUpperCase() !== want) continue;
      if (sp.n && e.getBoundingClientRect().left > 140) continue;     // left menu only
      return e;
    }
    return null;
  }  function ringAllowed() { return S.view === "run" && shellMode && !T.hidden && (S.popped ? S.hlPop : (S.open && S.hlDock)); }
  function ensureRing() {
    if (hl.ring) return hl.ring;
    var st = document.createElement("style");
    st.textContent = "@keyframes edgeCoachPulse{0%,100%{box-shadow:0 0 0 2px #fff,0 0 0 5px rgba(255,106,0,.55),0 0 16px 4px rgba(255,106,0,.6)}50%{box-shadow:0 0 0 2px #fff,0 0 0 9px rgba(255,106,0,.35),0 0 28px 8px rgba(255,106,0,.85)}}";
    document.documentElement.appendChild(st);
    var r = document.createElement("div");
    r.id = "edge-coach-ring";
    r.style.cssText = "position:fixed;pointer-events:none;z-index:2147482999;border:4px solid #FF6A00;border-radius:9px;background:rgba(255,106,0,.08);display:none;animation:edgeCoachPulse 1.6s ease-in-out infinite";
    document.documentElement.appendChild(r);
    hl.ring = r; return r;
  }
  function statusText() {
    if (S.view !== "run") return "";
    var sp = curSpec();
    if (!sp) return "No highlight for this step. Do it by hand.";
    if (hl.found) return ringAllowed() ? "Highlighted on the Edge page." : "On this screen: " + specLabel(sp) + ". Highlights are off.";
    var cb0 = curBlock(), lvl = (cb0 && cb0.at) || "facility";
    if (lvl === "corp" && siteLevel !== "corp") return "This step is at the Corporate level. Click Corporate at the top first.";
    if (lvl === "facility" && siteLevel === "corp") return "This block is at the facility level. Open a facility from the Facilities list first.";
    return "Can't see " + specLabel(sp) + " on this screen. Go back to a screen that has it.";
  }
  function updateStatus() { uis.forEach(function (u) { var n = u.el.querySelector("[data-status]"); if (n) n.textContent = statusText(); }); }

  /* ---------- the Edge frame: keep the address bar and tab title in step, and watch for pages that cannot be framed ---------- */
  var iconHref = "", badFrame = 0;
  var siteLevel = location.hostname === "enterprise.storedge.com" ? "corp" : "facility";
  function syncFrame() {
    try {
      var w = frame.contentWindow, href = w.location.href;
      if (href === "about:blank") return true;
      lastGood = href;
      if (href !== location.href) history.replaceState(null, "", href);
      var d = w.document;
      if (d.title && document.title !== d.title) document.title = d.title;
      var ic = d.querySelector('link[rel~="icon"]');
      if (ic && ic.href && ic.href !== iconHref) {
        iconHref = ic.href;
        var l = document.getElementById("edge-coach-icon");
        if (!l) { l = document.createElement("link"); l.id = "edge-coach-icon"; l.rel = "icon"; document.head.appendChild(l); }
        l.href = iconHref;
      }
      return true;
    } catch (e) { return false; }                // Edge moved to another site that cannot be shown inside a frame
  }
  function leaveShell(reason) {                    // fall back to plain Edge at the last page we could see
    try { sessionStorage.removeItem(ON_KEY); sessionStorage.setItem(NOTE_KEY, reason || "frame"); } catch (e) {}
    location.replace(stripMarker(lastGood));
  }
  // Safety net: if the page never draws a frame (a white screen), turn the coach off and show plain Edge again.
  function watchdog() {
    var drawn = false;
    requestAnimationFrame(function () { drawn = true; });
    setTimeout(function () { if (!drawn && document.visibilityState === "visible") leaveShell("draw"); }, 8000);     // a real stall never draws, so be patient
  }
  function leaveTo(url) { try { sessionStorage.removeItem(ON_KEY); } catch (e) {} location.href = url; }
  function exitCoach() { try { sessionStorage.removeItem(ON_KEY); } catch (e) {} location.href = lastGood; }

  // Moving between the two Edge sites (facility <-> Corporate): open the other site as the top page and keep the coach on.
  // The switch travels in the address as #edgeCoach=1, because each site has its own browser storage.
  var COACH_ORIGINS = ["https://www.storedgefms.com", "https://enterprise.storedge.com"];
  var MARK_RE = /[#&]edgeCoach=1(&|$)/;
  function stripMarker(u) { return u.replace(/#edgeCoach=1$/, "").replace(/#edgeCoach=1&/, "#").replace(/&edgeCoach=1/, ""); }
  function goCoachOrigin(href) { var u = new URL(href); u.hash = (u.hash.length > 1 ? u.hash + "&" : "#") + "edgeCoach=1"; location.href = u.href; }
  function onFrameMessage(e) {                    // the page inside the frame tells us where it is, even on another site
    var m = e.data; if (!frame || !m || !m.edgeCoach || e.source !== frame.contentWindow) return;
    try {
      var u = new URL(m.href); if (u.origin === location.origin) return;
      if (COACH_ORIGINS.indexOf(u.origin) > -1) goCoachOrigin(u.href); else leaveTo(u.href);
    } catch (err) {}
  }

  function hookFrame() {
    var d = fdoc(); if (!d || d.__edgeCoachHooked) return;
    d.__edgeCoachHooked = true;
    d.addEventListener("click", onFrameClick, true);
    d.addEventListener("keydown", panicKey, true);
    d.addEventListener("mouseover", onPickOver, true);                          // block editor: pick an item on screen
    d.addEventListener("keydown", onPickKey, true);
    ["mousedown", "mouseup", "pointerdown", "pointerup", "touchstart"].forEach(function (n) { d.addEventListener(n, onPickBlock, true); });
  }
  function onFrameClick(e) {
    if (pick) { e.preventDefault(); e.stopPropagation(); finishPick(e.target); return; }       // picking a highlight target for a custom block
    // When the rep clicks the highlighted element, tick the step and move to the next one.
    if (S.view === "run" && hl.el && (hl.el === e.target || hl.el.contains(e.target))) {
      var b = curBlock();
      if (b) { S.done[b.id + ":" + S.step] = true; if (S.step < b.steps.length - 1) S.step++; save(); renderAll(); }
    }
    // A link to the other Edge site opens as the top page so the panel moves with it.
    // Any other site cannot render beside the coach, so it opens as a normal page and the coach turns off for this tab.
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a && (!a.target || a.target === "_self")) {
      try {
        var u = new URL(a.href, a.ownerDocument.location.href);
        if (/^https?:$/.test(u.protocol) && u.origin !== location.origin) {
          e.preventDefault(); e.stopPropagation();
          if (COACH_ORIGINS.indexOf(u.origin) > -1) goCoachOrigin(u.href); else leaveTo(u.href);
        }
      } catch (err) {}
    }
  }
  function tick() {
    if (!shellMode) return;                       // coach off: this script does nothing to the page
    if (popUI && popUI.win.closed) unmountPop();
    if (shellMode) {
      if (syncFrame()) { badFrame = 0; hookFrame(); } else if (++badFrame >= 12) { leaveShell(); return; }
    }
    var cb = curBlock(), cs = (S.view === "run" && cb) ? cb.steps[S.step] : null;
    if (cs && cs[2] && cs[2] !== siteLevel && S.step < cb.steps.length - 1) {     // e.g. "click Corporate" when already at Corporate
      S.done[cb.id + ":" + S.step] = true; S.step++; save(); renderAll(); return;
    }
    var sp = curSpec(), el = null;
    if (sp) el = (hl.el && hl.el.isConnected && hl.spec === sp) ? hl.el : resolve(sp);
    if (sp !== hl.spec) { hl.spec = sp; hl.scrolled = false; }
    var found = !!el;
    if (found !== hl.found || el !== hl.el) { hl.el = el; hl.found = found; updateStatus(); }
    var ring = ensureRing();
    var show = (el && ringAllowed()) ? el : null;
    if (!show && T.flash && T.flash.until > Date.now() && T.flash.el.isConnected) show = T.flash.el;       // "Find it" in the block editor
    if (show) {
      var r = show.getBoundingClientRect(), fr = frame ? frame.getBoundingClientRect() : { left: 0, top: 0 };
      if (show === el && !hl.scrolled && (r.bottom < 0 || r.top > show.ownerDocument.defaultView.innerHeight)) { show.scrollIntoView({ block: "center" }); r = show.getBoundingClientRect(); }
      if (show === el) hl.scrolled = true;
      ring.style.left = (fr.left + r.left - 5) + "px"; ring.style.top = (fr.top + r.top - 5) + "px";
      ring.style.width = (r.width + 4) + "px"; ring.style.height = (r.height + 4) + "px";
      ring.style.display = "block";
    } else { ring.style.display = "none"; }
  }
  function startTick() { setInterval(tick, 250); }
  /* =====================================================================
   *  UI  (lives in its own browser window, so it never covers Edge)
   * ===================================================================== */
  var CSS = [
    ":host{all:initial}",
    "*{box-sizing:border-box}[hidden]{display:none!important}",
    ".panel{font:14px/1.45 'DM Sans',Calibri,system-ui,-apple-system,'Segoe UI',sans-serif;color:#141B4D;background:#F4F6FA;display:flex;flex-direction:column;min-height:0}",
    ".pop{height:100vh}",
    ".sm{padding:4px 10px!important;font-size:12.5px}",
    ".tag.mine{background:#FBE9E1;color:#7A2E12}",
    ".note{background:#FBE9E1;color:#9A3E1E;border-radius:9px;padding:8px 11px;font-size:13px}",
    ".flabel{display:block;font-size:12.5px;font-weight:700;color:#4B5380;margin:2px 0 4px}",
    ".chip.on{background:#FBE9E1;border-color:#DE754C;color:#9A3E1E;font-weight:700}",
    "ul.lib,ul.sdlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}",
    ".lib-card{background:#fff;border:1px solid #D7DBE6;border-radius:11px;padding:10px 12px}",
    ".lib-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}",
    ".lib-meta{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}",
    ".lib-detail{margin-top:8px;padding-top:8px;border-top:1px solid #E3E7F1;font-size:13px}.lib-detail p{margin:0 0 6px}",
    ".lib-steps{margin:0 0 6px;padding-left:18px}.lib-steps li{margin-bottom:2px}",
    "ol.stplist{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:8px}",
    ".stp{background:#fff;border:1px solid #D7DBE6;border-radius:10px;padding:8px}",
    ".pickbar{position:sticky;top:0;z-index:2}",
    ".q{width:100%;min-height:120px;resize:vertical;font:inherit;color:#141B4D;background:#fff;border:1px solid #C9CEDF;border-radius:8px;padding:8px 10px}",
    ".row2{display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
    ".agent{display:flex;justify-content:space-between;gap:8px;align-items:center;background:#fff;border:1px solid #D7DBE6;border-radius:8px;padding:5px 5px 5px 10px;font-size:13px}",
    ".err{color:#9A3E1E;font-size:12.5px;margin:4px 0 0}",
    ".dock{height:100vh;width:100%}",
    ".toast{position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:2147483000;max-width:min(420px,90vw);background:#141B4D;color:#fff;border-radius:10px;padding:10px 14px;font:500 13.5px/1.4 'DM Sans',system-ui,sans-serif;box-shadow:0 6px 24px rgba(20,27,77,.35)}",
    "button{font:inherit;color:inherit;cursor:pointer}",
    ".hd{background:#141B4D;border-bottom:3px solid #DE754C;color:#fff;padding:12px 12px;display:flex;align-items:center;gap:8px;flex:none}",
    ".hd svg{flex:none}.hd h1{font-size:14px;font-weight:800;margin:0;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}",
    ".hbtn{background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:7px;padding:5px 7px;font-size:12px;font-weight:500;white-space:nowrap;flex:none}.hbtn:hover{background:rgba(255,255,255,.22)}",
    ".tabs{display:flex;gap:0;padding:8px 8px 0;overflow-x:auto;scrollbar-width:none;background:#fff;border-bottom:1px solid #D7DBE6;flex:none}",
    ".tabs button{border:0;background:none;padding:8px 9px;white-space:nowrap;flex:none;font-weight:500;color:#4B5380;border-bottom:3px solid transparent;margin-bottom:-1px}",
    ".tabs button[aria-pressed=true]{color:#141B4D;font-weight:700;border-bottom-color:#DE754C}",
    ".body{overflow:auto;padding:14px;flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}",
    ".warn{background:#FBE9E1;border-radius:9px;padding:9px 11px;font-size:12.5px;color:#7A2E12}",
    ".sec h2{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#4B5380;margin:0 0 7px}",
    ".card{background:#fff;border:1px solid #D7DBE6;border-radius:11px;padding:12px}",
    "input[type=text],select{width:100%;font:inherit;color:#141B4D;background:#fff;border:1px solid #C9CEDF;border-radius:8px;padding:8px 10px}",
    ".needs{display:flex;flex-direction:column;gap:5px}",
    ".need{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:#fff;border:1px solid #D7DBE6;border-radius:8px;padding:7px 10px;font-weight:500}",
    ".need .rk{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;border:1.5px solid #C9CEDF;color:transparent}",
    ".need[aria-pressed=true]{background:#FBE9E1;border-color:#DE754C}.need[aria-pressed=true] .rk{background:#DE754C;border-color:#DE754C;color:#fff}",
    ".chips{display:flex;flex-wrap:wrap;gap:6px}",
    ".chip{border:1px solid #C9CEDF;background:#fff;border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:500}.chip:hover{border-color:#DE754C}",
    ".seg{display:flex;gap:5px}.seg button{flex:1;border:1px solid #C9CEDF;background:#fff;border-radius:8px;padding:7px 4px;font-weight:500}",
    ".seg button[aria-pressed=true]{background:#141B4D;color:#fff;border-color:#141B4D;font-weight:700}",
    ".bar{display:flex;gap:2px;height:12px;border-radius:6px;overflow:hidden;background:#E3E7F1;margin:2px 0 6px}",
    ".bar i{display:block;background:#DE754C;min-width:3px}.bar i:nth-child(even){background:#141B4D}.bar.over i{background:#7C2629}.bar.over i:nth-child(even){background:#9A3E1E}",
    ".sum{font-size:12.5px;color:#4B5380}.sum b{color:#141B4D}.over-t{color:#9A3E1E;font-weight:700}",
    ".plan{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}",
    ".row{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:9px;align-items:center;background:#fff;border:1px solid #D7DBE6;border-radius:9px;padding:7px 9px}",
    ".row .n{width:26px;height:26px;border-radius:7px;background:#141B4D;color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px}",
    ".row .t{font-weight:700;text-align:left;background:none;border:0;padding:0;display:block;width:100%}.row .t:hover{color:#9A3E1E;text-decoration:underline}",
    ".row small{color:#4B5380;font-size:12px}",
    ".ctl{display:flex;gap:3px}.ib{width:26px;height:26px;border:1px solid #D7DBE6;background:#fff;border-radius:6px;color:#4B5380;display:grid;place-items:center;font-size:13px;padding:0}.ib:hover:not(:disabled){border-color:#DE754C;color:#141B4D}.ib:disabled{opacity:.3;cursor:default}",
    ".primary{background:#141B4D;color:#fff;border:1px solid #141B4D;border-radius:9px;padding:9px 14px;font-weight:700}.primary:hover{background:#DE754C;border-color:#DE754C}",
    ".ghost{background:#fff;border:1px solid #C9CEDF;border-radius:9px;padding:8px 12px;font-weight:500}.ghost:hover{border-color:#DE754C}.ghost:disabled{opacity:.4;cursor:default}",
    ".hint{font-size:12.5px;color:#4B5380;margin:0}",
    ".empty{color:#4B5380;padding:10px 2px}",
    /* run view */
    ".ttl{font-size:20px;font-weight:800;letter-spacing:-.01em;margin:0}",
    ".meta{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:12.5px;color:#4B5380}",
    ".tag{background:#FBE9E1;color:#9A3E1E;border-radius:5px;padding:1px 7px;font-weight:500}",
    ".timer{display:flex;align-items:center;gap:10px;background:#E8ECF5;border-radius:10px;padding:8px 11px}",
    ".clock{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.clock.over{color:#9A3E1E}",
    ".steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}",
    ".step{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;align-items:start;border-radius:9px;padding:6px 7px;border:1px solid transparent}",
    ".step.cur{background:#fff;border-color:#DE754C;box-shadow:inset 0 0 0 1px #DE754C}",
    ".box{width:22px;height:22px;border-radius:50%;border:2px solid #B9C0D6;background:#fff;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center;padding:0;margin-top:1px}",
    ".step.done .box{background:#DE754C;border-color:#DE754C}",
    ".stext{text-align:left;background:none;border:0;padding:0;font-weight:500}.step.done .stext{color:#4B5380;text-decoration:line-through}",
    ".loc{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:#9A3E1E;background:#FBE9E1;border-radius:4px;padding:0 5px;text-decoration:none}",
    ".status{font-size:12.5px;color:#9A3E1E;margin:8px 0 0;min-height:18px}",
    "blockquote{margin:0;padding:10px 12px;background:#E8ECF5;border-left:4px solid #DE754C;border-radius:0 9px 9px 0;font-size:14.5px}",
    ".ask blockquote{background:#FBE9E1;border-left-color:#DE754C}",
    ".ask h2{color:#9A3E1E}",
    "details{background:#fff;border:1px solid #D7DBE6;border-radius:9px;padding:8px 11px}summary{cursor:pointer;font-weight:700;font-size:13px}",
    "details p{margin:6px 0 0;color:#2E3566}",
    ".nav{display:flex;justify-content:space-between;gap:8px;padding:10px 14px;border-top:1px solid #D7DBE6;background:#fff;flex:none}",
    ".tgl{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:#2E3566}.tgl input{margin-top:3px;accent-color:#DE754C}",
    /* hangs from the top edge, centred, in the empty middle of Edge's top bar */
    ".launch{position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:7px;background:#141B4D;color:#fff;border:0;border-bottom:3px solid #DE754C;border-radius:0 0 10px 10px;padding:6px 16px 7px;font:700 13px/1 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 12px rgba(20,27,77,.3)}",
    ".launch:hover{background:#DE754C}"
  ].join("");

  var uis = [];            // mounted coach windows: {mode:'pop', el, win}
  var popUI = null, launcher = null, host = null, toastEl = null, toastTimer = 0;

  function logo() { return '<svg width="20" height="23" viewBox="10 6 69 79" aria-hidden="true"><polygon points="27.5,18.1 44,8.5 76.3,26.5 58.8,36.3" fill="#fff"/><polygon points="58.8,36.3 76.3,26.9 76.5,46.5" fill="#009CB6"/><polygon points="12.5,26.5 21,21.5 76.5,53.5 76.5,64.4 67.5,69 12.5,37.3" fill="#fff"/><polygon points="12.5,44.4 30,54 12.5,63.5" fill="#009CB6"/><polygon points="12.5,64 29.4,54.4 61,72.5 44,82.3" fill="#fff"/></svg>'; }

  function head(mode) {
    var btns = mode === "dock"
      ? '<button class="hbtn" data-act="pop" title="Open the coach in its own window. Use this on client calls so the panel is not part of the shared tab.">Pop out</button><button class="hbtn" data-act="close" title="Hide the panel and give Edge the full width">Hide</button><button class="hbtn" data-act="exit" title="Turn the coach off and go back to plain Edge">Exit</button>'
      : '<button class="hbtn" data-act="dock">Dock in Edge</button>';
    return '<div class="hd">' + logo() + '<h1>Solutions Playbook</h1>' + btns + '</div>' +
      '<div class="tabs"><button data-act="view" data-v="plan" aria-pressed="' + (S.view === "plan") + '">Plan</button><button data-act="view" data-v="lib" aria-pressed="' + (S.view === "lib") + '">Library</button><button data-act="view" data-v="run" aria-pressed="' + (S.view === "run") + '">Run</button><button data-act="view" data-v="practice" aria-pressed="' + (S.view === "practice") + '">Practice</button><button data-act="view" data-v="glean" aria-pressed="' + (S.view === "glean") + '">Agents</button></div>';
  }

  function planView(mode) {
    var tot = planMins(), over = tot > S.length;
    var inPlan = {}; S.plan.forEach(function (id) { inPlan[id] = true; });
    var addOpts = allBlocks().filter(function (b) { return !inPlan[b.id]; }).map(function (b) { return '<option value="' + b.id + '">' + esc(b.title) + ' (+' + b.mins + ' min)</option>'; }).join("");
    var h = '';
    h += mode === "dock"
      ? '<div class="warn"><b>Practice layout.</b> This panel is part of the Edge tab, so a client would see it if you share the tab. On a call, press <b>Pop out</b>, or <b>Hide</b> to give Edge the full width.</div>'
      : '<p class="hint">This window is separate from Edge. On a Zoom call, share only the Edge tab or window.</p>';
    h += '<div class="sec"><h2>The prospect</h2><input type="text" id="pname" placeholder="e.g. Harbor Self Storage" value="' + esc(S.name) + '" aria-label="Prospect or company"></div>';
    h += '<div class="sec"><h2>What do they need?</h2><p class="hint" style="margin-bottom:8px">First pick is their top priority and is shown first.</p><div class="needs">' +
      NEEDS.map(function (n) { var i = S.needs.indexOf(n.id); return '<button class="need" data-act="need" data-id="' + n.id + '" aria-pressed="' + (i > -1) + '"><span class="rk">' + (i > -1 ? i + 1 : "") + '</span><span>' + esc(n.label) + '</span></button>'; }).join("") +
      '</div><p class="hint" style="margin:10px 0 6px">Practice scenarios:</p><div class="chips">' +
      PRESETS.map(function (p, i) { return '<button class="chip" data-act="preset" data-i="' + i + '">' + esc(p.label) + '</button>'; }).join("") + '</div></div>';
    h += '<div class="sec"><h2>Meeting length</h2><div class="seg">' + LENGTHS.map(function (l) { return '<button data-act="len" data-l="' + l + '" aria-pressed="' + (S.length === l) + '">' + l + ' min</button>'; }).join("") + '</div></div>';
    h += '<div class="sec"><h2>' + (S.name.trim() ? "Plan for " + esc(S.name.trim()) : "Your plan") + '</h2>';
    if (S.manual) h += '<div class="warn" style="margin-bottom:8px">You edited this plan by hand. <button class="ghost" data-act="rebuild" style="padding:3px 9px;margin-left:6px">Rebuild from needs</button></div>';
    h += '<div class="bar' + (over ? " over" : "") + '">' + S.plan.map(function (id) { return '<i data-flex="' + BY[id].mins + '"></i>'; }).join("") + '</div>';
    h += '<div class="sum"><b>' + tot + ' min</b> of demo in a <b>' + S.length + ' min</b> meeting. ' + (over ? '<span class="over-t">' + (tot - S.length) + ' min over.</span>' : (S.length - tot) + ' min left for questions.') + '</div>';
    if (!S.plan.length) h += '<p class="empty">Pick at least one need to build a plan.</p>';
    else h += '<ol class="plan">' + S.plan.map(function (id, i) {
      var b = BY[id], m = matched(b);
      return '<li class="row"><span class="n">' + (i + 1) + '</span><span><button class="t" data-act="start" data-i="' + i + '">' + esc(b.title) + '</button><small>' + b.mins + ' min' + (b.at === "corp" ? ' · Corporate level' : '') + (b.core ? ' · always first' : (m.length ? ' · ' + esc(m.map(function (x) { return NBY[x].label; }).join(", ")) : '')) + '</small></span>' +
        '<span class="ctl"><button class="ib" data-act="up" data-id="' + id + '" aria-label="Move up"' + (i === 0 || b.core || BY[S.plan[i - 1]].core ? " disabled" : "") + '>&#8593;</button><button class="ib" data-act="down" data-id="' + id + '" aria-label="Move down"' + (i === S.plan.length - 1 || b.core ? " disabled" : "") + '>&#8595;</button><button class="ib" data-act="rm" data-id="' + id + '" aria-label="Remove"' + (b.core ? " disabled" : "") + '>&#10005;</button></span></li>';
    }).join("") + '</ol>';
    if (addOpts) h += '<div style="margin-top:8px"><select id="addsel" aria-label="Add a block"><option value="">Add a block…</option>' + addOpts + '</select></div>';
    h += '</div>';
    h += savedView();
    return h;
  }

  function runBody(mode) {
    var b = curBlock();
    if (!b) return '<p class="empty">There is no plan yet. Go to Plan and pick what the prospect needs.</p>';
    var m = matched(b), el = S.elapsed[b.id] || 0;
    var agenda = S.plan.map(function (id, i) { return '<option value="' + i + '"' + (i === S.idx ? " selected" : "") + '>' + (i + 1) + '. ' + esc(BY[id].title) + '</option>'; }).join("");
    var h = '';
    h += '<div><select id="agsel" aria-label="Jump to block">' + agenda + '</select></div>';
    h += '<div><h2 class="ttl">' + esc(b.title) + '</h2><div class="meta"><span>Block ' + (S.idx + 1) + ' of ' + S.plan.length + '</span><span>·</span><span>' + b.mins + ' min</span>' + (b.at === "corp" ? '<span class="tag">Corporate level</span>' : '') + (b.mine ? '<span class="tag mine">Mine</span>' : '') + m.map(function (x) { return '<span class="tag">' + esc(NBY[x].label) + '</span>'; }).join("") + '</div></div>';
    if (b.mine) h += '<div class="row2"><button class="ghost sm" data-act="run-edit">Edit this block</button></div>';
    h += '<div class="timer"><span class="clock' + (el > b.mins * 60 ? " over" : "") + '" data-clock>' + fmt(el) + '</span><span class="hint" style="flex:1">of ' + b.mins + ' min</span><button class="ghost" data-act="timer" style="padding:5px 10px">' + (T.running ? "Pause" : "Start") + '</button><button class="ghost" data-act="treset" style="padding:5px 10px">Reset</button></div>';
    h += !b.steps.length ? '<div class="sec"><h2>Topic</h2><p class="hint">No on-screen steps for this block. Use the notes below to practise talking it through.</p></div>' : '<div class="sec"><h2>On screen</h2><ol class="steps">' + b.steps.map(function (s, i) {
      var d = !!S.done[b.id + ":" + i];
      return '<li class="step' + (i === S.step ? " cur" : "") + (d ? " done" : "") + '"><button class="box" data-act="chk" data-i="' + i + '" aria-label="Mark step done">' + (d ? "&#10003;" : "") + '</button><span><button class="stext" data-act="step" data-i="' + i + '">' + esc(s[0]) + '</button>' + (s[1] ? '<span class="loc">highlight</span>' : '') + '</span></li>';
    }).join("") + '</ol><p class="status" data-status>' + esc(statusText()) + '</p>' +
      (S.step < b.steps.length - 1 ? '<div class="row2" style="margin-top:6px"><button class="ghost sm" data-act="nextstep">Done, next step</button></div>' : '') + '</div>';
    if (b.say) h += '<div class="sec"><h2>What to say</h2><blockquote>' + esc(b.say) + '</blockquote></div>';
    if (b.ask) h += '<div class="sec ask"><h2>Ask the prospect</h2><blockquote>' + esc(b.ask) + '</blockquote></div>';
    if (b.why) h += '<details><summary>Why we show this</summary><p>' + esc(b.why) + '</p></details>';
    if (b.watch) h += '<details><summary>Watch out</summary><p>' + esc(b.watch) + '</p></details>';
    if (b.guide) h += '<p class="hint">Practice the clicks first: Resource Center &#8250; How-To Guides &#8250; <b>' + esc(b.guide) + '</b>.</p>';
    var on = mode === "dock" ? S.hlDock : S.hlPop;
    h += '<label class="tgl"><input type="checkbox" data-act="hl"' + (on ? " checked" : "") + '><span><b>Highlights on the Edge page</b> (practice). Turn this off when you are presenting, or your client will see the highlight ring on the shared tab.</span></label>';
    return h;
  }

  function panelHTML(mode) {
    var h = head(mode);
    if (S.view === "plan") return h + '<div class="body" data-body>' + planView(mode) + '</div>';
    if (S.view === "glean") return h + '<div class="body" data-body>' + gleanView(mode) + '</div>';
    if (S.view === "practice") return h + '<div class="body" data-body>' + practiceView(mode) + '</div>';
    if (S.view === "lib") return h + '<div class="body" data-body>' + libraryView(mode) + '</div>';
    var foot = S.plan.length ? '<div class="nav"><button class="ghost" data-act="prev"' + (S.idx === 0 ? " disabled" : "") + '>Previous block</button>' +
      (S.idx < S.plan.length - 1 ? '<button class="primary" data-act="next">Next block</button>' : '<button class="primary" data-act="finish">Finish</button>') + '</div>' : '';
    return h + '<div class="body" data-body>' + runBody(mode) + '</div>' + foot;
  }

  function renderUI(u) {
    var body = u.el.querySelector("[data-body]"), top = body ? body.scrollTop : 0;
    var root = u.el.getRootNode(), ae = root && root.activeElement, aid = (ae && ae.id && u.el.contains(ae)) ? ae.id : null;
    var ss = aid && ae.selectionStart != null ? ae.selectionStart : null, se = aid && ae.selectionEnd != null ? ae.selectionEnd : null;
    u.el.innerHTML = panelHTML(u.mode);
    if (aid) { var again = u.el.querySelector('[id="' + aid + '"]'); if (again) { again.focus(); if (ss != null && again.setSelectionRange) { try { again.setSelectionRange(ss, se); } catch (e) {} } } }
    Array.prototype.forEach.call(u.el.querySelectorAll("[data-flex]"), function (n) { n.style.flex = n.getAttribute("data-flex"); });
    var nb = u.el.querySelector("[data-body]"); if (nb) nb.scrollTop = top;
  }
  function renderAll() {
    uis.forEach(renderUI);
    applyLayout();
    if (launcher) launcher.hidden = T.hidden || (shellMode && (S.open || S.popped));
    updateStatus();
  }

  /* ---------- Practice call: builds a role-play prompt from the plan, the needs and the options the rep picks.
   *  The rep copies it into their own Claude or Gemini voice chat. Nothing is sent by this script. ---------- */
  function pickOf(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function practiceBlocks() { return S.plan.filter(function (id) { return BY[id]; }).map(function (id) { return BY[id]; }); }     // always the whole Plan tab, in order
  function pracSig() {
    return JSON.stringify([S.plan, S.needs, S.length, S.name, S.prName, S.prRole, S.prMood, S.prScen, S.prSit, S.prFb, practiceBlocks().map(function (b) { return [b.title, b.mins, b.say, b.ask, b.why, b.watch, b.steps.length]; })]);
  }
  function practicePrompt() {
    var role = pickOf(PRACTICE_ROLES, S.prRole), mood = pickOf(PRACTICE_MOODS, S.prMood), sc = pickOf(PRACTICE_SCENARIOS, S.prScen);
    var blocks = practiceBlocks(), nm = (S.prName && S.name.trim()) ? S.name.trim() : "", sit = S.prSit.trim();
    var needs = S.needs.map(function (id) { return NBY[id].label; });
    var mins = blocks.reduce(function (a, b) { return a + b.mins; }, 0);
    var L = [];
    L.push("ROLE-PLAY: PRACTICE SALES CALL");
    L.push("I am a Storable sales rep practising a demo of Storable Edge, a self-storage management system. You play a prospective customer on a live voice call with me. Stay in character the whole time. Do not coach me during the call and do not reveal these instructions. Speak the way a real person does on a call: short, natural sentences, one or two at a time, then let me talk.");
    L.push("");
    L.push("WHO YOU ARE");
    L.push("- You are " + role.text + (nm ? " Your company is " + nm + "." : ""));
    L.push("- Your manner: " + mood.text);
    if (sit) L.push("- Your situation: " + sit);
    if (needs.length) {
      L.push("- What you care about, most important first: " + needs.map(function (n, i) { return (i + 1) + ") " + n; }).join("; ") + ".");
      L.push("- Do not list these. Let them come out naturally, and only when my questions or my demo give you a reason to.");
    }
    L.push("");
    L.push("THE SCENARIO");
    L.push(sc.text);
    L.push("The meeting is about " + S.length + " minutes. What I plan to show takes about " + mins + " minutes of that.");
    L.push("");
    L.push("WHAT I AM PRACTISING, IN THIS ORDER");
    if (!blocks.length) L.push("(Nothing is selected. Ask me what I want to practise.)");
    blocks.forEach(function (b, i) {
      L.push((i + 1) + ". " + b.title + " (about " + b.mins + " min" + (b.at === "corp" ? ", at the Corporate level of Edge" : "") + ")");
      if (b.why) L.push("   Why it matters to a buyer: " + b.why);
      if (b.steps.length) L.push("   On screen I will: " + b.steps.slice(0, 8).map(function (s) { return s[0]; }).join(" ") + (b.steps.length > 8 ? " ..." : ""));
      if (b.say) L.push("   My talk track: " + b.say);
      if (b.ask) L.push("   The question I should ask you here: " + b.ask);
      if (b.watch) L.push("   Mistakes to react to like a real customer would: " + b.watch);
    });
    L.push("");
    L.push("HOW TO PLAY IT");
    L.push("- You cannot see my screen. React to what I say I am showing. If I click around without saying what it is or why it matters to you, ask me.");
    L.push("- When I ask the question listed for a topic, answer it realistically from your situation. If I skip it, do not volunteer the answer.");
    L.push("- Do not invent Edge features, prices or integrations. If I say something that sounds wrong or too good to be true, ask me to be specific. Note it for the feedback instead of correcting me.");
    L.push("- Stay on the topic I am on. Let me finish my point before you react.");
    L.push("");
    if (S.prFb) {
      L.push("WHEN I SAY \"END CALL\"");
      L.push("Step out of character and give me feedback in plain language:");
      L.push("1. Which of the questions above did I ask, and which did I skip?");
      L.push("2. Did I connect what I showed to your priorities, or just describe features?");
      L.push("3. How did I handle your objections and questions?");
      L.push("4. Pacing against the " + S.length + " minute meeting.");
      L.push("5. The one thing I did best, and the three things to change next time, each with a quote of what I said and a better way to put it.");
      L.push("Judge me only on the notes above. Do not guess about product details that are not in them.");
    } else {
      L.push("When I say \"end call\", step out of character, say thanks, and stop.");
    }
    L.push("");
    L.push("Start now: say a short hello as the customer, then wait for me to begin.");
    return L.join("\n");
  }
  function practiceView() {
    var sig = pracSig(); if (S.pq && S.pqSig !== sig) S.pq = "";            // options changed: write a fresh prompt
    var app = pickOf(VOICE_APPS, S.prApp), blocks = practiceBlocks();
    var h = '<div class="sec"><h2>Who is on the call?</h2>' +
      '<select id="pr-role" aria-label="Who the AI plays">' + PRACTICE_ROLES.map(function (r) { return '<option value="' + r.id + '"' + (S.prRole === r.id ? " selected" : "") + '>' + esc(r.label) + '</option>'; }).join("") + '</select>' +
      '<div class="seg" style="margin-top:8px">' + PRACTICE_MOODS.map(function (m) { return '<button data-act="pr-mood" data-id="' + m.id + '" aria-pressed="' + (S.prMood === m.id) + '">' + esc(m.label) + '</button>'; }).join("") + '</div>' +
      '<textarea class="q" id="pr-sit" aria-label="Their situation" placeholder="Optional. For example: 8 sites in Texas, on another system today, the last software rollout went badly." style="margin-top:8px;min-height:64px">' + esc(S.prSit) + '</textarea>' +
      '<label class="tgl" style="margin-top:6px"><input type="checkbox" data-act="pr-name"' + (S.prName ? " checked" : "") + '><span>Use the prospect name from the Plan tab' + (S.name.trim() ? ' (' + esc(S.name.trim()) + ')' : '') + '</span></label></div>';
    h += '<div class="sec"><h2>Scenario</h2><select id="pr-scen" aria-label="Practice scenario">' + PRACTICE_SCENARIOS.map(function (s) { return '<option value="' + s.id + '"' + (S.prScen === s.id ? " selected" : "") + '>' + esc(s.label) + '</option>'; }).join("") + '</select></div>';
    h += '<p class="hint">The call follows your <button class="ghost sm" data-act="view" data-v="plan" style="padding:1px 7px">Plan tab</button>: ' +
      (S.plan.length ? S.plan.length + ' block' + (S.plan.length === 1 ? '' : 's') + ', ' + S.length + ' min, priorities ' + (S.needs.length ? esc(S.needs.map(function (id) { return NBY[id].label; }).join(", ")) : 'none picked') + '.' : 'it is empty, so add blocks there first.') + '</p>';
    h += '<div class="sec"><h2>Your prompt</h2><div class="seg" style="margin-bottom:8px">' + VOICE_APPS.map(function (a) { return '<button data-act="pr-app" data-id="' + a.id + '" aria-pressed="' + (S.prApp === a.id) + '">' + esc(a.label) + '</button>'; }).join("") + '</div>' +
      '<textarea class="q" id="pr-q" aria-label="Role-play prompt to copy" style="min-height:220px">' + esc(S.pq || practicePrompt()) + '</textarea>' +
      '<label class="tgl" style="margin:6px 0"><input type="checkbox" data-act="pr-fb"' + (S.prFb ? " checked" : "") + '><span>Give me feedback when I say "end call"</span></label>' +
      '<div class="row2"><button class="primary" data-act="pr-copy">Copy prompt</button><button class="ghost" data-act="pr-open">Open ' + esc(app.label) + '</button></div>' +
      '<p class="hint" style="margin-top:8px">Paste it as your first message, then start voice mode' + (app.id === "glean" ? ' with the waveform button next to the message box. Use the main Glean Assistant: voice does not work with a specific agent. If you do not see the button, your Glean admin may have voice turned off' : '') + '. You can edit the text first. Changing the options above writes a new prompt.</p>' +
      '<div class="warn" style="margin-top:8px">Wear headphones so the AI voice does not echo into Zoom. This is for practice only, not for live client calls.' + (blocks.length ? '' : ' Nothing is selected above.') + '</div></div>';
    return h;
  }
  function openVoice(win) {
    var app = pickOf(VOICE_APPS, S.prApp);
    // a new browser tab; the same named tab is reused next time
    var g = win.open(app.url, "edgeDemoCoachVoice");
    if (!g) toast("The browser blocked the new tab. Allow pop-ups for this site, then click Open again.");
    else { try { g.focus(); } catch (e) {} }
  }

  /* ---------- Agents tab: opens a Glean agent (the rep's own Glean session: nothing passes through this script or any shared server) ---------- */
  function allAgents() {
    var mine = (S.gleanAgents || []).map(function (a) { return { label: a.label, url: a.url, mine: true }; });
    return GLEAN_AGENTS.map(function (a) { return { label: a.label, url: a.url }; }).concat(mine);
  }
  function currentAgent() {
    var list = allAgents();
    for (var i = 0; i < list.length; i++) if (list[i].url === S.gleanSel) return list[i];
    return list[0] || null;
  }
  function gleanView() {
    var list = allAgents(), cur = currentAgent();
    var h = '<div class="sec"><h2>Open an agent</h2><p class="hint">Opens Glean in a new browser tab, signed in as you. Solutions Playbook never sees what you ask or what Glean answers.</p>' +
      '<select id="gl-sel" aria-label="Glean agent" style="margin-top:8px">' + list.map(function (a) { return '<option value="' + esc(a.url) + '"' + (cur && a.url === cur.url ? " selected" : "") + '>' + esc(a.label) + '</option>'; }).join("") + '</select>' +
      '<div class="row2" style="margin-top:8px"><button class="primary" data-act="glean-open">Open in Glean</button>' +
      (cur && cur.mine ? '<button class="ghost" data-act="glean-rm" data-i="' + (list.indexOf(cur) - GLEAN_AGENTS.length) + '">Remove this agent</button>' : '') + '</div></div>';
    h += '<div class="sec"><h2>Add your own agent</h2>' +
      '<p class="hint" style="margin:0 0 6px">Paste its link from Glean. It is added to the list above, only in your browser.</p>' +
      '<input type="text" id="gl-new-label" placeholder="Name, for example Pricing helper" aria-label="Agent name" style="margin-bottom:6px">' +
      '<input type="text" id="gl-new-url" placeholder="https://app.glean.com/chat/agents/..." aria-label="Agent link">' +
      (T.gleanMsg ? '<p class="err">' + esc(T.gleanMsg) + '</p>' : '') +
      '<div class="row2" style="margin-top:8px"><button class="ghost" data-act="glean-add">Add agent</button></div></div>';
    return h;
  }
  function openGlean(win) {
    var ag = currentAgent(); if (!ag) return;
    // a new browser tab; the same named tab is reused next time, so repeated clicks do not pile up tabs
    var g = win.open(ag.url, "edgeDemoCoachGlean");
    if (!g) toast("The browser blocked the new tab. Allow pop-ups for this site, then click Open in Glean again.");
    else { try { g.focus(); } catch (e) {} }
  }
  function addGleanAgent(btn) {
    var p = btn.closest(".panel"), label = p.querySelector("#gl-new-label").value.trim(), raw = p.querySelector("#gl-new-url").value.trim(), u = null;
    try { u = new URL(raw); } catch (e) {}
    if (!label) T.gleanMsg = "Give the agent a name.";
    else if (!u || u.protocol !== "https:" || !(u.hostname === "glean.com" || /\.glean\.com$/.test(u.hostname))) T.gleanMsg = "Use the agent's link from Glean. It starts with https:// and is on glean.com.";
    else { S.gleanAgents.push({ label: label, url: u.href }); S.gleanSel = u.href; T.gleanMsg = ""; save(); }
    renderAll();
  }

  /* =====================================================================
   *  BLOCK LIBRARY  (browse, build a demo, write your own blocks, share them)
   *  Custom blocks live only in the rep's own browser (Tampermonkey storage).
   * ===================================================================== */
  function str(v, max) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max); }          // one line
  function txt(v, max) { return String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, max); }           // several lines
  function cleanSpec(s) {                                   // a highlight target, checked so a pasted block cannot carry anything odd
    if (!s || typeof s !== "object") return null;
    var o = {};
    if (s.n) o.n = str(s.n, 60); else if (s.s) o.s = str(s.s, 200); else if (s.b) o.b = str(s.b, 60); else if (s.t) o.t = str(s.t, 80); else return null;
    if (o.s) { try { document.createDocumentFragment().querySelector(o.s); } catch (e) { return null; } }     // not a usable selector
    if (s.l) o.l = str(s.l, 60);
    if (s.g) o.g = String(s.g).replace(/[^a-z0-9]/gi, "").slice(0, 12);
    if (s.u) o.u = Math.max(0, Math.min(5, parseInt(s.u, 10) || 0));
    return o;
  }
  function cleanBlock(raw, keepId) {
    if (!raw || typeof raw !== "object") return null;
    var title = str(raw.title, 60); if (!title) return null;
    var steps = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 20).map(function (s) {
      var text = str(Array.isArray(s) ? s[0] : s && s.text, 200); if (!text) return null;
      return [text, cleanSpec(Array.isArray(s) ? s[1] : s && s.spec)];
    }).filter(Boolean);
    var id = (keepId && typeof raw.id === "string" && /^my-[a-z0-9]+$/.test(raw.id)) ? raw.id : "my-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    return {
      id: id, mine: true, title: title, mins: Math.max(1, Math.min(30, parseInt(raw.mins, 10) || 5)),
      at: (raw.at === "corp" || raw.at === "both") ? raw.at : "facility",
      needs: (Array.isArray(raw.needs) ? raw.needs : []).filter(function (n) { return NBY[n]; }),
      after: [], base: 1000, guide: "",
      why: txt(raw.why, 600), say: txt(raw.say, 800), ask: txt(raw.ask, 400), watch: txt(raw.watch, 400), steps: steps
    };
  }
  function exportBlock(b) {
    return { title: b.title, mins: b.mins, at: b.at || "facility", needs: b.needs.slice(), why: b.why || "", say: b.say || "", ask: b.ask || "", watch: b.watch || "",
      steps: b.steps.map(function (s) { return { text: s[0], spec: s[1] || null }; }) };
  }
  function levelOf(b) { return b.at === "corp" ? "corp" : (b.at === "both" ? "both" : "facility"); }

  // the editor works on a draft (kept in storage, so it survives a trip between the facility and Corporate sites)
  function stepToDraft(s) {
    var sp = s[1] || null, kind = "none", val = "";
    if (sp) { if (sp.n) { kind = "n"; val = sp.n; } else if (sp.s) { kind = "s"; val = sp.s; } else if (sp.b) { kind = "b"; val = sp.b; } else if (sp.t) { kind = "t"; val = sp.t; } }
    return { text: s[0], kind: kind, val: val, l: (sp && sp.l) || "" };
  }
  function draftFromBlock(b) {
    return { id: b && b.mine ? b.id : "", title: b ? b.title + (b.mine ? "" : " (my copy)") : "", mins: b ? b.mins : 5, at: b ? levelOf(b) : "facility", needs: b ? b.needs.slice() : [],
      why: b ? b.why || "" : "", say: b ? b.say || "" : "", ask: b ? b.ask || "" : "", watch: b ? b.watch || "" : "", steps: b ? b.steps.map(stepToDraft) : [] };
  }
  function draftStepSpec(s) {
    if (!s || s.kind === "none" || !String(s.val).trim()) return null;
    var sp = {}; sp[s.kind] = String(s.val).trim(); if (s.l) sp.l = s.l; else if (s.kind === "s") sp.l = "the item";
    return sp;
  }
  function draftToBlock(d) {
    return cleanBlock({ id: d.id, title: d.title, mins: d.mins, at: d.at, needs: d.needs, why: d.why, say: d.say, ask: d.ask, watch: d.watch,
      steps: d.steps.map(function (s) { return { text: s.text, spec: draftStepSpec(s) }; }) }, true);
  }
  function saveDraft() {
    var d = S.draft; d.title = String(d.title).trim();
    if (!d.title) { T.draftErr = "Give the block a title."; renderAll(); return; }
    var b = draftToBlock(d); if (!b) { T.draftErr = "That block could not be saved."; renderAll(); return; }
    var at = -1; S.myBlocks.forEach(function (x, i) { if (x.id === b.id) at = i; });
    if (at > -1) S.myBlocks[at] = b; else S.myBlocks.push(b);
    reindex(); S.draft = null; T.draftErr = ""; T.lib.q = ""; T.lib.need = ""; T.lib.level = "all"; T.lib.open[b.id] = true; T.lib.msg = "Saved \"" + b.title + "\". Add it to your plan with Add to plan."; save(); renderAll();
  }
  function deleteBlock(id) {
    S.myBlocks = S.myBlocks.filter(function (b) { return b.id !== id; });
    S.plan = S.plan.filter(function (x) { return x !== id; }); S.idx = Math.min(S.idx, Math.max(0, S.plan.length - 1));
    reindex(); S.draft = null; T.draftErr = ""; save(); renderAll();
  }
  function togglePlan(id) {
    var b = BY[id]; if (!b || b.core) return;
    if (S.plan.indexOf(id) > -1) S.plan = S.plan.filter(function (x) { return x !== id; }); else S.plan.push(id);
    S.manual = true; S.idx = Math.min(S.idx, Math.max(0, S.plan.length - 1));
  }

  function copyString(btn, text) {
    var doc = btn.ownerDocument, w = doc.defaultView, label = btn.textContent;
    var ok = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = label; }, 1600); };
    var fallback = function () {
      var ta = doc.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;left:-9999px;top:0";
      (btn.closest(".panel") || doc.body).appendChild(ta); ta.select();
      var done = false; try { done = doc.execCommand("copy"); } catch (e) {}
      ta.remove(); if (done) ok(); else { btn.textContent = "Could not copy"; setTimeout(function () { btn.textContent = label; }, 2200); }
    };
    try { w.navigator.clipboard.writeText(text).then(ok, fallback); } catch (e) { fallback(); }
  }
  function doImport(btn) {
    var p = btn.closest(".panel"), raw = p.querySelector("#lib-imp").value.trim(), list = [];
    try {
      var j = JSON.parse(raw);
      if (Array.isArray(j)) list = j; else if (j && Array.isArray(j.blocks)) list = j.blocks; else if (j && j.block) list = [j.block]; else list = [j];
    } catch (e) { T.lib.msg = "That is not a block. Paste the text you got from Copy block."; renderAll(); return; }
    var added = 0;
    list.slice(0, 30).forEach(function (r) { var b = cleanBlock(r, false); if (b) { S.myBlocks.push(b); added++; } });
    if (!added) { T.lib.msg = "No blocks found in that text."; renderAll(); return; }
    reindex(); T.lib.importing = false; T.lib.level = "mine"; T.lib.msg = "Imported " + added + (added === 1 ? " block." : " blocks."); save(); renderAll();
  }

  // pick an item on the Edge page and turn it into a highlight target
  var pick = null, pickRing = null;
  function specFor(el) {
    var d = el.ownerDocument, w = d.defaultView, cssEsc = (w.CSS && w.CSS.escape) ? w.CSS.escape : function (s) { return s; };
    var a = el.closest ? (el.closest("a,button,[role=button],[role=tab],li,label") || el) : el;
    var label = (a.innerText || a.getAttribute("aria-label") || a.title || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (a.tagName === "A" && label && label === label.toUpperCase() && a.getBoundingClientRect().left < 140) return { n: label };       // left menu
    if (a.tagName === "A" && a.getAttribute("href") && a.getAttribute("href") !== "#") {
      var tail = a.getAttribute("href").split("?")[0].split("/").filter(Boolean).slice(-2).join("/");
      var sel = 'a[href$="' + tail + '"]';
      if (tail && d.querySelectorAll(sel).length === 1) return { s: (el !== a && el.tagName === "I" && d.querySelectorAll(sel + " i.icon").length === 1) ? sel + " i.icon" : sel, l: label || tail };
    }
    if (a.id && d.querySelectorAll("#" + cssEsc(a.id)).length === 1) return { s: "#" + cssEsc(a.id), l: label || a.id };
    var cls = a.classList ? Array.prototype.slice.call(a.classList) : [];
    for (var i = 0; i < cls.length; i++) {
      var c = a.tagName.toLowerCase() + "." + cssEsc(cls[i]);
      if (d.querySelectorAll(c).length === 1) return { s: c, l: label || cls[i] };
    }
    if (label && label.length <= 40) return { t: label, l: label };
    var path = [], n = a;
    for (var k = 0; n && n.nodeType === 1 && k < 4; k++, n = n.parentElement) {
      var idx = 1, sib = n; while ((sib = sib.previousElementSibling)) if (sib.tagName === n.tagName) idx++;
      path.unshift(n.tagName.toLowerCase() + ":nth-of-type(" + idx + ")");
    }
    return { s: path.join(" > "), l: "the picked item" };
  }
  function startPick(cb) {
    if (!shellMode || !fdoc()) { toast("Turn the coach on first, then open the Edge screen you want."); return; }
    pick = { cb: cb }; T.picking = true; renderAll();
  }
  function stopPick() { pick = null; T.picking = false; if (pickRing) pickRing.style.display = "none"; renderAll(); }
  function finishPick(el) {
    var cb = pick.cb, spec = specFor(el);
    pick = null; T.picking = false; if (pickRing) pickRing.style.display = "none";
    cb(spec);
  }
  function onPickOver(e) {
    if (!pick || !e.target || e.target.nodeType !== 1) return;
    if (!pickRing) {
      pickRing = document.createElement("div");
      pickRing.style.cssText = "position:fixed;pointer-events:none;z-index:2147482998;border:3px dashed #DE754C;border-radius:6px;background:rgba(222,117,76,.12);display:none";
      document.documentElement.appendChild(pickRing);
    }
    var r = e.target.getBoundingClientRect(), fr = frame.getBoundingClientRect();
    pickRing.style.left = (fr.left + r.left - 2) + "px"; pickRing.style.top = (fr.top + r.top - 2) + "px";
    pickRing.style.width = (r.width + 2) + "px"; pickRing.style.height = (r.height + 2) + "px"; pickRing.style.display = "block";
  }
  function onPickBlock(e) { if (pick) { e.preventDefault(); e.stopPropagation(); } }
  function onPickKey(e) { if (pick && e.key === "Escape") { e.preventDefault(); stopPick(); } }
  function findDraftStep(i) {
    var sp = draftStepSpec(S.draft.steps[i]);
    if (!sp) { toast("Choose what to highlight first."); return; }
    var el = shellMode ? resolve(sp) : null;
    if (!el) { toast("Not on this Edge screen. Open the page that has it, then try again."); return; }
    T.flash = { el: el, until: Date.now() + 2600 }; tick();
  }

  /* ---------- the Library tab ---------- */
  function needTags(b, max) {
    var tags = b.needs.slice(0, max).map(function (n) { return '<span class="tag">' + esc(NBY[n].label) + '</span>'; }).join("");
    return tags + (b.needs.length > max ? '<span class="tag fixed">+' + (b.needs.length - max) + '</span>' : "");
  }
  function libCard(b) {
    var inPlan = S.plan.indexOf(b.id) > -1, open = !!T.lib.open[b.id];
    var h = '<li class="lib-card"><div class="lib-top"><b>' + esc(b.title) + '</b><span class="mins">' + b.mins + ' min</span></div>' +
      '<div class="lib-meta">' + (levelOf(b) === "corp" ? '<span class="tag">Corporate level</span>' : '') + (b.mine ? '<span class="tag mine">Mine</span>' : '') + needTags(b, 3) + '</div>' +
      '<div class="row2" style="margin-top:8px">' +
      (b.core ? '<span class="hint">Always first in a demo</span>' : '<button class="' + (inPlan ? 'ghost' : 'primary') + ' sm" data-act="lib-toggle" data-id="' + esc(b.id) + '">' + (inPlan ? "Remove from plan" : "Add to plan") + '</button>') +
      '<button class="ghost sm" data-act="lib-open" data-id="' + esc(b.id) + '" aria-expanded="' + open + '">' + (open ? "Hide details" : "Details") + '</button>' +
      (b.mine ? '<button class="ghost sm" data-act="lib-edit" data-id="' + esc(b.id) + '">Edit</button>' : '<button class="ghost sm" data-act="lib-mycopy" data-id="' + esc(b.id) + '" title="Make your own editable copy">Make my copy</button>') + '</div>';
    if (open) {
      h += '<div class="lib-detail">' + (b.why ? '<p><b>Why:</b> ' + esc(b.why) + '</p>' : '') +
        (b.steps.length ? '<ol class="lib-steps">' + b.steps.map(function (s) { return '<li>' + esc(s[0]) + (s[1] ? ' <span class="loc">highlight</span>' : '') + '</li>'; }).join("") + '</ol>' : '<p class="hint">Topic only. No on-screen steps.</p>') +
        (b.say ? '<p><b>Say:</b> ' + esc(b.say) + '</p>' : '') + (b.ask ? '<p><b>Ask:</b> ' + esc(b.ask) + '</p>' : '') +
        (b.mine ? '<div class="row2"><button class="ghost sm" data-act="lib-copyone" data-id="' + esc(b.id) + '">Copy block</button></div>' : '') + '</div>';
    }
    return h + '</li>';
  }
  function libraryView() {
    if (S.draft) return editorView();
    var L = T.lib, q = L.q.trim().toLowerCase(), all = allBlocks(), nMine = S.myBlocks.length;
    var list = all.filter(function (b) {
      if (L.level === "mine" && !b.mine) return false;
      if (L.level === "facility" && levelOf(b) === "corp") return false;
      if (L.level === "corp" && levelOf(b) === "facility") return false;
      if (L.need && b.needs.indexOf(L.need) < 0) return false;
      if (q) { var hay = (b.title + " " + (b.why || "") + " " + (b.say || "") + " " + b.needs.map(function (n) { return NBY[n].label; }).join(" ")).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
      return true;
    });
    var h = '<div class="sec"><h2>Block library</h2><p class="hint">Choose blocks to build a demo, or write your own topics to practise.</p>' +
      '<input type="text" id="lib-q" placeholder="Search blocks" aria-label="Search blocks" value="' + esc(L.q) + '" style="margin-top:8px">' +
      '<div class="seg" style="margin-top:8px">' + [["all", "All"], ["facility", "Facility"], ["corp", "Corporate"], ["mine", "Mine (" + nMine + ")"]].map(function (o) { return '<button data-act="lib-level" data-l="' + o[0] + '" aria-pressed="' + (L.level === o[0]) + '">' + o[1] + '</button>'; }).join("") + '</div>' +
      '<select id="lib-need" aria-label="Filter by need" style="margin-top:8px"><option value="">Any need</option>' + NEEDS.map(function (n) { return '<option value="' + n.id + '"' + (L.need === n.id ? " selected" : "") + '>' + esc(n.label) + '</option>'; }).join("") + '</select>' +
      '<div class="row2" style="margin-top:8px"><button class="primary" data-act="lib-new">New block</button><button class="ghost" data-act="lib-import">Import</button>' + (nMine ? '<button class="ghost" data-act="lib-exportall">Copy my blocks</button>' : '') + '</div></div>';
    if (L.importing) h += '<div class="sec"><h2>Import blocks</h2><p class="hint">Paste text a colleague copied with Copy block.</p><textarea class="q" id="lib-imp" aria-label="Block text to import" style="margin-top:6px;min-height:90px"></textarea><div class="row2" style="margin-top:6px"><button class="primary" data-act="lib-import-do">Import</button><button class="ghost" data-act="lib-import-cancel">Cancel</button></div></div>';
    if (L.msg) h += '<div class="note">' + esc(L.msg) + '</div>';
    h += '<p class="hint">' + list.length + ' of ' + all.length + ' blocks · ' + S.plan.length + ' in your plan</p>';
    h += list.length ? '<ul class="lib">' + list.map(libCard).join("") + '</ul>' : '<p class="empty">No blocks match. Clear the search, or create a new block.</p>';
    return h;
  }

  /* ---------- the block editor ---------- */
  function editorView() {
    var d = S.draft, isNew = !d.id;
    var kinds = [["none", "No highlight"], ["n", "Left menu item"], ["b", "Button or link"], ["t", "Exact text"], ["s", "CSS selector"]];
    var ph = { n: "Menu label, for example REPORTS", b: "Button text, for example Save", t: "Text shown on screen", s: "#id or .class" };
    var h = '';
    if (T.picking) h += '<div class="warn pickbar"><b>Click the item in Edge.</b> It is outlined as you move over it. <button class="ghost sm" data-act="pick-cancel">Cancel</button></div>';
    h += '<div class="sec"><h2>' + (isNew ? "New block" : "Edit block") + '</h2>' +
      '<label class="flabel" for="d-title">Title</label><input type="text" id="d-title" maxlength="60" placeholder="For example Explaining autopay fees" value="' + esc(d.title) + '">' +
      '<div class="row2" style="margin-top:8px"><div><label class="flabel" for="d-mins">Minutes</label><select id="d-mins">' + [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30].map(function (m) { return '<option value="' + m + '"' + (+d.mins === m ? " selected" : "") + '>' + m + '</option>'; }).join("") + '</select></div>' +
      '<div style="flex:1;min-width:140px"><label class="flabel" for="d-at">Where in Edge</label><select id="d-at">' + [["facility", "Facility level"], ["corp", "Corporate level"], ["both", "Either"]].map(function (o) { return '<option value="' + o[0] + '"' + (d.at === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></div></div>' +
      '<label class="flabel" style="margin-top:8px">Needs it answers <span class="hint">(used to suggest it in a plan)</span></label><div class="chips">' +
      NEEDS.map(function (n) { return '<button class="chip' + (d.needs.indexOf(n.id) > -1 ? " on" : "") + '" data-act="d-need" data-id="' + n.id + '" aria-pressed="' + (d.needs.indexOf(n.id) > -1) + '">' + esc(n.label) + '</button>'; }).join("") + '</div></div>';
    h += '<div class="sec"><h2>Notes</h2>' +
      [["d-why", "Why we show this", d.why], ["d-say", "What to say", d.say], ["d-ask", "Ask the prospect", d.ask], ["d-watch", "Watch out", d.watch]].map(function (f) {
        return '<label class="flabel" for="' + f[0] + '">' + f[1] + '</label><textarea class="q" id="' + f[0] + '" style="min-height:64px;margin-bottom:8px">' + esc(f[2]) + '</textarea>';
      }).join("") + '</div>';
    h += '<div class="sec"><h2>On-screen steps</h2><p class="hint">Optional. A block with no steps is a topic to talk through. To highlight something in Edge, open that Edge screen first, then click Pick on screen.</p><ol class="stplist">' +
      d.steps.map(function (s, i) {
        return '<li class="stp"><input type="text" data-sf="text" data-si="' + i + '" placeholder="What the rep does, for example Open the Reports tab" aria-label="Step ' + (i + 1) + '" value="' + esc(s.text) + '">' +
          '<div class="row2" style="margin-top:6px"><select data-sf="kind" data-si="' + i + '" aria-label="Highlight type">' + kinds.map(function (k) { return '<option value="' + k[0] + '"' + (s.kind === k[0] ? " selected" : "") + '>' + k[1] + '</option>'; }).join("") + '</select>' +
          (s.kind !== "none" ? '<input type="text" data-sf="val" data-si="' + i + '" placeholder="' + esc(ph[s.kind]) + '" aria-label="Highlight target" value="' + esc(s.val) + '" style="flex:1;min-width:120px">' : '') + '</div>' +
          '<div class="row2" style="margin-top:6px"><button class="ghost sm" data-act="d-pick" data-i="' + i + '">Pick on screen</button>' + (s.kind !== "none" ? '<button class="ghost sm" data-act="d-find" data-i="' + i + '">Find it</button>' : '') + '<span style="flex:1"></span>' +
          '<button class="ib" data-act="d-up" data-i="' + i + '" aria-label="Move step up"' + (i === 0 ? " disabled" : "") + '>&#8593;</button><button class="ib" data-act="d-down" data-i="' + i + '" aria-label="Move step down"' + (i === d.steps.length - 1 ? " disabled" : "") + '>&#8595;</button><button class="ib" data-act="d-del-step" data-i="' + i + '" aria-label="Remove step">&#10005;</button></div></li>';
      }).join("") + '</ol><button class="ghost" data-act="d-add-step">Add a step</button></div>';
    if (T.draftErr) h += '<p class="err">' + esc(T.draftErr) + '</p>';
    h += '<div class="row2"><button class="primary" data-act="d-save">Save block</button><button class="ghost" data-act="d-cancel">Cancel</button>' + (!isNew ? '<button class="ghost" data-act="d-delete" style="margin-left:auto">Delete</button>' : '') + '</div>';
    return h;
  }

  /* ---------- saved demos (shown under the plan) ---------- */
  function savedView() {
    var h = '<div class="row2" style="margin-top:12px"><button class="ghost" data-act="goto-lib">Browse the block library</button></div>';
    h += '<div class="sec" style="margin-top:16px"><h2>Saved demos</h2><div class="row2"><input type="text" id="sd-name" maxlength="50" placeholder="Name this plan" aria-label="Name for this demo" style="flex:1;min-width:120px"><button class="ghost" data-act="sd-save">Save</button></div>';
    if (T.sdMsg) h += '<p class="hint" style="margin-top:6px">' + esc(T.sdMsg) + '</p>';
    if (S.saved.length) h += '<ul class="sdlist">' + S.saved.map(function (d, i) {
      var mins = d.plan.reduce(function (a, id) { return a + (BY[id] ? BY[id].mins : 0); }, 0);
      return '<li class="agent"><span>' + esc(d.name) + ' <span class="hint">' + d.plan.filter(function (id) { return BY[id]; }).length + ' blocks · ' + mins + ' min</span></span><span class="row2" style="gap:4px"><button class="ghost sm" data-act="sd-load" data-i="' + i + '">Load</button><button class="ib" data-act="sd-del" data-i="' + i + '" aria-label="Delete ' + esc(d.name) + '">&#10005;</button></span></li>';
    }).join("") + '</ul>';
    return h + '</div>';
  }
  function saveDemo(btn) {
    var inp = btn.closest(".panel").querySelector("#sd-name"), name = str(inp && inp.value, 50);
    if (!S.plan.length) { T.sdMsg = "Build a plan first."; renderAll(); return; }
    if (!name) name = "Demo " + new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
    S.saved.unshift({ name: name, plan: S.plan.slice(), needs: S.needs.slice(), length: S.length });
    S.saved = S.saved.slice(0, 30); T.sdMsg = "Saved \"" + name + "\"."; save(); renderAll();
  }
  function loadDemo(i) {
    var d = S.saved[i]; if (!d) return;
    S.plan = d.plan.filter(function (id) { return BY[id]; }); S.needs = (d.needs || []).filter(function (n) { return NBY[n]; });
    S.length = d.length || 45; S.manual = true; S.idx = 0; S.step = 0; S.view = "plan"; T.sdMsg = "Loaded \"" + d.name + "\".";
    if (S.plan.length < d.plan.length) T.sdMsg += " Some blocks in it no longer exist and were left out.";
  }
  /* ---------- actions (shared by both windows) ---------- */
  function go(i) { S.idx = Math.max(0, Math.min(i, S.plan.length - 1)); S.step = 0; S.view = "run"; save(); renderAll(); }
  function move(id, dir) {
    var i = S.plan.indexOf(id), j = i + dir;
    if (j < 0 || j >= S.plan.length || BY[S.plan[j]].core || BY[id].core) return;
    S.plan.splice(i, 1); S.plan.splice(j, 0, id); S.manual = true;
  }
  function onClick(e) {
    var t = e.target.closest("[data-act]"); if (!t) return;
    var a = t.getAttribute("data-act"), id = t.getAttribute("data-id"), i = +t.getAttribute("data-i");
    switch (a) {
      case "view": S.view = t.getAttribute("data-v"); break;
      case "need": var k = S.needs.indexOf(id); if (k > -1) S.needs.splice(k, 1); else S.needs.push(id); if (!S.manual) build(); break;
      case "preset": S.needs = PRESETS[i].needs.slice(); build(); break;
      case "len": S.length = +t.getAttribute("data-l"); if (!S.manual) build(); break;
      case "rebuild": build(); break;
      case "up": move(id, -1); break;
      case "down": move(id, 1); break;
      case "rm": S.plan = S.plan.filter(function (x) { return x !== id; }); S.manual = true; S.idx = Math.min(S.idx, Math.max(0, S.plan.length - 1)); break;
      case "start": S.idx = i; S.step = 0; S.view = "run"; break;
      case "prev": S.idx--; S.step = 0; break;
      case "next": S.idx++; S.step = 0; break;
      case "finish": S.view = "plan"; S.idx = 0; S.step = 0; S.done = {}; S.elapsed = {}; T.running = false; break;
      case "step": S.step = i; break;
      case "chk": var b = curBlock(); S.done[b.id + ":" + i] = !S.done[b.id + ":" + i]; if (S.done[b.id + ":" + i] && i === S.step && i < b.steps.length - 1) S.step++; break;
      case "nextstep": var nb = curBlock(); S.done[nb.id + ":" + S.step] = true; if (S.step < nb.steps.length - 1) S.step++; break;
      case "timer": T.running = !T.running; break;
      case "treset": S.elapsed[S.plan[S.idx]] = 0; break;
      case "hl": if (S.popped) S.hlPop = t.checked; else S.hlDock = t.checked; break;
      case "pop": popOut(); return;
      case "dock": dockBack(); return;
      case "close": S.open = false; break;
      case "exit": exitCoach(); return;
      case "glean-open": openGlean(t.ownerDocument.defaultView); return;
      case "glean-add": addGleanAgent(t); return;
      case "glean-rm": S.gleanAgents.splice(i, 1); S.gleanSel = ""; break;
      case "pr-mood": S.prMood = id; break;
      case "pr-app": S.prApp = id; break;
      case "pr-name": S.prName = t.checked; break;
      case "pr-fb": S.prFb = t.checked; break;
      case "pr-copy": var pq = t.closest(".panel").querySelector("#pr-q"); copyString(t, pq ? pq.value : practicePrompt()); return;
      case "pr-open": openVoice(t.ownerDocument.defaultView); return;
      case "goto-lib": S.view = "lib"; break;
      case "run-edit": S.draft = draftFromBlock(curBlock()); T.draftErr = ""; S.view = "lib"; break;
      case "lib-level": T.lib.level = t.getAttribute("data-l"); break;
      case "lib-toggle": togglePlan(id); break;
      case "lib-open": T.lib.open[id] = !T.lib.open[id]; break;
      case "lib-new": S.draft = draftFromBlock(null); T.draftErr = ""; T.lib.msg = ""; break;
      case "lib-edit": S.draft = draftFromBlock(BY[id]); T.draftErr = ""; T.lib.msg = ""; break;
      case "lib-mycopy": S.draft = draftFromBlock(BY[id]); S.draft.id = ""; T.draftErr = ""; T.lib.msg = ""; break;
      case "lib-import": T.lib.importing = true; T.lib.msg = ""; break;
      case "lib-import-cancel": T.lib.importing = false; break;
      case "lib-import-do": doImport(t); return;
      case "lib-copyone": copyString(t, JSON.stringify({ edgeCoachBlock: 1, block: exportBlock(BY[id]) }, null, 1)); return;
      case "lib-exportall": copyString(t, JSON.stringify({ edgeCoachBlocks: 1, blocks: S.myBlocks.map(exportBlock) }, null, 1)); return;
      case "d-need": var dn = S.draft.needs.indexOf(id); if (dn > -1) S.draft.needs.splice(dn, 1); else S.draft.needs.push(id); break;
      case "d-add-step": S.draft.steps.push({ text: "", kind: "none", val: "", l: "" }); break;
      case "d-del-step": S.draft.steps.splice(i, 1); break;
      case "d-up": if (i > 0) { var su = S.draft.steps.splice(i, 1)[0]; S.draft.steps.splice(i - 1, 0, su); } break;
      case "d-down": if (i < S.draft.steps.length - 1) { var sd = S.draft.steps.splice(i, 1)[0]; S.draft.steps.splice(i + 1, 0, sd); } break;
      case "d-pick": startPick(function (spec) {
        var s = S.draft && S.draft.steps[i]; if (!s) return;
        s.kind = spec.n ? "n" : spec.s ? "s" : spec.b ? "b" : "t"; s.val = spec.n || spec.s || spec.b || spec.t; s.l = spec.l || "";
        if (!String(s.text).trim()) s.text = "Click " + (spec.l || s.val);
        save(); renderAll();
      }); return;
      case "pick-cancel": stopPick(); return;
      case "d-find": findDraftStep(i); return;
      case "d-save": saveDraft(); return;
      case "d-cancel": S.draft = null; T.draftErr = ""; break;
      case "d-delete": deleteBlock(S.draft.id); return;
      case "sd-save": saveDemo(t); return;
      case "sd-load": loadDemo(i); break;
      case "sd-del": S.saved.splice(i, 1); break;
    }
    save(); renderAll();
  }
  function onInput(e) {
    var tg = e.target, sf = tg.getAttribute && tg.getAttribute("data-sf");
    if (tg.id === "pname") { S.name = tg.value; save(); }
    else if (tg.id === "pr-q") { S.pq = tg.value; S.pqSig = pracSig(); save(); }
    else if (tg.id === "pr-sit") { S.prSit = tg.value.slice(0, 600); save(); renderAll(); }
    else if (tg.id === "lib-q") { T.lib.q = tg.value; renderAll(); }
    else if (S.draft && /^d-(title|why|say|ask|watch)$/.test(tg.id)) { S.draft[tg.id.slice(2)] = tg.value; save(); }
    else if (S.draft && sf && (sf === "text" || sf === "val")) { var ds = S.draft.steps[+tg.getAttribute("data-si")]; if (ds) { ds[sf] = tg.value; if (sf === "val") ds.l = ""; save(); } }
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === "addsel" && t.value) { S.plan.push(t.value); S.manual = true; save(); renderAll(); }
    else if (t.id === "agsel") { go(+t.value); }
    else if (t.id === "lib-need") { T.lib.need = t.value; renderAll(); }
    else if (S.draft && (t.id === "d-mins" || t.id === "d-at")) { S.draft[t.id.slice(2)] = t.id === "d-mins" ? +t.value : t.value; save(); }
    else if (S.draft && t.getAttribute && t.getAttribute("data-sf") === "kind") { var ks = S.draft.steps[+t.getAttribute("data-si")]; if (ks) { ks.kind = t.value; ks.l = ""; if (t.value === "none") ks.val = ""; save(); renderAll(); } }
    else if (t.id === "pr-role") { S.prRole = t.value; save(); renderAll(); }
    else if (t.id === "pr-scen") { S.prScen = t.value; save(); renderAll(); }
    else if (t.id === "gl-sel") { S.gleanSel = t.value; save(); renderAll(); }
  }
  function onKey(e) {
    if (S.view !== "run") return;
    var tag = (e.target.tagName || "").toLowerCase(); if (tag === "input" || tag === "select" || tag === "textarea") return;
    if (e.key === "ArrowRight" && S.idx < S.plan.length - 1) { S.idx++; S.step = 0; save(); renderAll(); }
    if (e.key === "ArrowLeft" && S.idx > 0) { S.idx--; S.step = 0; save(); renderAll(); }
  }
  function wire(el) {
    el.addEventListener("click", onClick); el.addEventListener("input", onInput);
    el.addEventListener("change", onChange); el.addEventListener("keydown", onKey);
    el.tabIndex = -1;
  }

  /* ---------- the Edge frame and the docked panel ---------- */
  var frame = null, colEl = null, dockUI = null, shellMode = false, lastGood = location.href, PANEL_W = 380;

  function makeRoot(parent) {
    var h = document.createElement("div"); h.style.cssText = "width:100%;height:100%";
    parent.appendChild(h);
    var r = h.attachShadow({ mode: "open" });
    var sheet = new CSSStyleSheet(); sheet.replaceSync(CSS); r.adoptedStyleSheets = [sheet];
    return r;
  }
  // Replace the page with a shell: Edge runs in a frame filling the left side, the coach panel takes the right.
  // Edge then sees a genuinely narrower screen, so its menus, fixed bars and Task List all stay inside the frame.
  function buildShell() {
    var url = stripMarker(location.href); shellMode = true; lastGood = url;
    if (url !== location.href) { try { history.replaceState(null, "", url); } catch (e) {} }
    // Reset the document properly. Stopping the page and deleting its contents leaves the browser thinking the page is still
    // loading, and it never draws (a white screen). open/write/close gives a clean, finished document.
    try { window.stop(); } catch (e) {}
    document.open(); document.write("<!doctype html><html><head></head><body></body></html>"); document.close();
    var head = document.head, body = document.body;
    if (!head || !body || head.children.length || body.children.length) {      // the browser ignored open(): clear the page by hand
      var de = document.documentElement; while (de.firstChild) de.removeChild(de.firstChild);
      head = document.createElement("head"); body = document.createElement("body");
      de.appendChild(head); de.appendChild(body);
    }
    var st = document.createElement("style");
    st.textContent = "html,body{margin:0;height:100%;overflow:hidden;background:#fff}body{display:flex}" +
      "#edge-frame{flex:1 1 auto;min-width:0;height:100%;border:0;display:block}" +
      "#edge-coach-col{flex:none;width:0;height:100%;overflow:hidden;background:#F4F6FA}" +
      "#edge-coach-div{flex:none;width:9px;height:100%;cursor:col-resize;background:#E3E7F1;border-left:1px solid #C9CEDF;display:none;position:relative;touch-action:none;user-select:none;outline:none}" +
      "#edge-coach-div i{position:absolute;left:2px;top:50%;width:3px;height:44px;margin-top:-22px;border-radius:2px;background:#9AA3C4}" +
      "#edge-coach-div:hover,#edge-coach-div:focus-visible,#edge-coach-div.drag{background:#F6D5C7}#edge-coach-div:hover i,#edge-coach-div:focus-visible i,#edge-coach-div.drag i{background:#DE754C}";
    head.appendChild(st);
    var t = document.createElement("title"); t.textContent = "Storable Edge"; head.appendChild(t);
    frame = document.createElement("iframe"); frame.id = "edge-frame"; frame.name = "edgeCoachFrame";
    frame.setAttribute("allow", "clipboard-read; clipboard-write; fullscreen");
    frame.addEventListener("load", function () { syncFrame(); hookFrame(); });
    body.appendChild(frame);
    mountDivider(body);
    colEl = document.createElement("div"); colEl.id = "edge-coach-col"; body.appendChild(colEl);
    // Edge's own scripts from before the reset may still try to add things to the page. Keep only the frame and the panel.
    new MutationObserver(function () {
      Array.prototype.slice.call(body.children).forEach(function (n) { if (n !== frame && n !== colEl && n !== dividerEl) n.remove(); });
    }).observe(body, { childList: true });
    frame.src = url;
  }
  // ---------- the draggable divider between Edge and the panel ----------
  var dividerEl = null;
  function clampW(w) { return Math.max(340, Math.min(Math.min(720, window.innerWidth - 320), Math.round(w))); }
  function applyLayout() {                        // Edge's frame takes whatever width the panel leaves
    var docked = shellMode && S.open && !S.popped && !T.hidden;
    S.panelW = clampW(S.panelW || PANEL_W);
    if (colEl) colEl.style.width = docked ? S.panelW + "px" : "0px";
    if (dividerEl) dividerEl.style.display = docked ? "block" : "none";
  }
  function mountDivider(body) {
    var d = document.createElement("div");
    d.id = "edge-coach-div"; d.tabIndex = 0;
    d.setAttribute("role", "separator"); d.setAttribute("aria-orientation", "vertical");
    d.setAttribute("aria-label", "Resize the coach panel"); d.title = "Drag to resize. Double-click to reset.";
    d.appendChild(document.createElement("i"));
    var dragging = false;
    d.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true; e.preventDefault();
      try { d.setPointerCapture(e.pointerId); } catch (x) {}
      frame.style.pointerEvents = "none";         // the frame must not swallow the mouse while dragging
      document.documentElement.style.cursor = "col-resize"; d.className = "drag";
    });
    d.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      S.panelW = clampW(window.innerWidth - e.clientX - d.offsetWidth / 2); applyLayout();
    });
    var end = function (e) {
      if (!dragging) return; dragging = false;
      try { d.releasePointerCapture(e.pointerId); } catch (x) {}
      frame.style.pointerEvents = ""; document.documentElement.style.cursor = ""; d.className = ""; save();
    };
    d.addEventListener("pointerup", end); d.addEventListener("pointercancel", end);
    d.addEventListener("dblclick", function () { S.panelW = PANEL_W; applyLayout(); save(); });
    d.addEventListener("keydown", function (e) {  // keyboard: left widens the panel, right narrows it
      if (e.key === "ArrowLeft") S.panelW = clampW(S.panelW + 20); else if (e.key === "ArrowRight") S.panelW = clampW(S.panelW - 20); else return;
      e.preventDefault(); applyLayout(); save();
    });
    body.appendChild(d); dividerEl = d;
  }
  function mountDockPanel() {
    var root = makeRoot(colEl);
    var panel = document.createElement("div"); panel.className = "panel dock"; wire(panel);
    root.appendChild(panel);
    dockUI = { mode: "dock", el: panel, win: window };
    uis.push(dockUI);
  }

  /* ---------- launcher tab (top center) and toast ---------- */
  function mountOverlay() {
    host = document.createElement("div"); host.id = "edge-demo-coach-host";
    var root = host.attachShadow({ mode: "open" });
    var sheet = new CSSStyleSheet(); sheet.replaceSync(CSS); root.adoptedStyleSheets = [sheet];
    launcher = document.createElement("button"); launcher.className = "launch";
    launcher.innerHTML = logo() + "<span>Solutions Playbook</span>"; launcher.setAttribute("aria-label", "Open the Solutions Playbook");
    launcher.addEventListener("click", onLauncher);
    root.appendChild(launcher);
    toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.hidden = true; toastEl.setAttribute("role", "status");
    root.appendChild(toastEl);
    document.documentElement.appendChild(host);
  }
  function onLauncher() {
    if (!shellMode) {                                   // first use in this tab: switch the side panel on
      try { sessionStorage.setItem(ON_KEY, "1"); } catch (e) { toast("This browser will not let the coach switch on in this tab."); return; }
      location.reload(); return;
    }
    S.open = true; save(); renderAll();                 // panel was hidden: bring it back
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, 8000);
  }
  /* ---------- the coach window ---------- */
  function mountPop(w) {
    try {
      w.document.open(); w.document.write("<!doctype html><title>Solutions Playbook</title><body style='margin:0'></body>"); w.document.close();
      var sheet = new w.CSSStyleSheet(); sheet.replaceSync(CSS + "body{margin:0;background:#F4F6FA}");
      w.document.adoptedStyleSheets = [sheet];
      var panel = w.document.createElement("div"); panel.className = "panel pop"; wire(panel);
      w.document.body.appendChild(panel);
      popUI = { mode: "pop", el: panel, win: w };
      uis.push(popUI); panel.focus();
      return true;
    } catch (err) { return false; }
  }
  function unmountPop() {
    if (!popUI) return;
    uis = uis.filter(function (u) { return u !== popUI; }); popUI = null;
    S.popped = false; S.open = true; save(); renderAll();
  }
  function dockBack() {
    var w = popUI && popUI.win;
    unmountPop();
    try { if (w) w.close(); } catch (e) {}
  }
  function popOut() {
    // Open along the right edge of the screen, full height. Snap Edge to the left half (Win + Left) to sit them side by side.
    var sw = window.screen, width = 440;
    var feat = "popup=yes,width=" + width + ",height=" + (sw.availHeight || 860) +
      ",left=" + ((sw.availLeft || 0) + (sw.availWidth || 1400) - width) + ",top=" + (sw.availTop || 0);
    var w = window.open("", "edgeDemoCoachWin", feat);
    if (!w) { toast("The browser blocked the coach window. Allow pop-ups for www.storedgefms.com, then click Solutions Playbook again."); return; }
    if (!mountPop(w)) { toast("Could not open the coach window."); return; }
    S.popped = true; save(); renderAll();
  }

  /* ---------- clocks ---------- */
  function startClock() { setInterval(function () {
    if (!T.running || S.view !== "run" || !S.plan.length) return;
    var id = S.plan[S.idx], b = BY[id];
    S.elapsed[id] = (S.elapsed[id] || 0) + 1;
    uis.forEach(function (u) { var c = u.el.querySelector("[data-clock]"); if (c) { c.textContent = fmt(S.elapsed[id]); c.className = "clock" + (S.elapsed[id] > b.mins * 60 ? " over" : ""); } });
    if (++T.sinceSave >= 5) { T.sinceSave = 0; save(); }
  }, 1000); }

  /* ---------- panic key: Alt+Shift+H hides the panel and the ring so Edge goes full width ---------- */
  function panicKey(e) {
    if (e.altKey && e.shiftKey && (e.key === "H" || e.key === "h")) { T.hidden = !T.hidden; renderAll(); tick(); }
  }

  /* ---------- start ---------- */
  function start() {
    if (MARK_RE.test(location.hash)) { try { sessionStorage.setItem(ON_KEY, "1"); } catch (e) {} }
    var on = false; try { on = sessionStorage.getItem(ON_KEY) === "1"; } catch (e) {}
    if (on) {
      buildShell();
      document.addEventListener("keydown", panicKey, true);        // after the reset, which clears listeners
      window.addEventListener("message", onFrameMessage);
      window.addEventListener("resize", applyLayout); mountOverlay(); mountDockPanel();
      if (S.popped) {                             // page was reloaded while the coach window was open
        var w = null; try { w = window.open("", "edgeDemoCoachWin"); } catch (e) {}
        if (!(w && !w.closed && mountPop(w))) { S.popped = false; }
      }
      renderAll();
      startTick(); startClock(); watchdog();
    } else {                                      // plain Edge: only the Solutions Playbook tab is added
      var plain = function () {
        mountOverlay(); renderAll();
        var note = null; try { note = sessionStorage.getItem(NOTE_KEY); sessionStorage.removeItem(NOTE_KEY); } catch (e) {}
        if (note === "draw") toast("The coach could not draw this page beside Edge, so it was turned off. Edge is back to normal. You can try Solutions Playbook again.");
        else if (note) toast("Edge moved to a page that cannot be shown beside the coach, so the coach was turned off. Click Solutions Playbook to turn it back on.");
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", plain); else plain();
    }
  }
  (function ready(fn) {
    if (document.documentElement) { fn(); return; }
    var iv = setInterval(function () { if (document.documentElement) { clearInterval(iv); fn(); } }, 5);
  })(start);
  window.__edgeDemoCoachDebug = { S: S, hl: hl, tick: tick, build: build, mountPop: mountPop, renderAll: renderAll };
})();
