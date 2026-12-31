/**
 * Qypulse FAQ bank — all 36 questions and answers from Section 07
 * grouped by customer task, each with a stable readable fragment anchor
 * and canonical ownerPath '/faq'.
 * Internal workflow labels ("Owner", "Check", "Review") and draft numbers
 * are intentionally omitted from this public module.
 */

import { SITE_FACTS } from './siteFacts.js';

export const FAQ_TOPICS = [
  {
    id: 'choosing-a-service',
    title: 'Choosing a Service',
    description: 'What Qypulse builds, relationship with RSP, and core MetaTrader 5 terminology.',
    ctaPath: '/algorithmic-trading-solutions',
    ctaLabel: 'Explore Algo Models',
  },
  {
    id: 'turning-rules-into-a-specification',
    title: 'Turning Rules into a Specification',
    description: 'How to document trading rules, examples, conversions, and broker compatibility.',
    ctaPath: '/contact',
    ctaLabel: 'Contact Us',
  },
  {
    id: 'evidence-testing-and-limitations',
    title: 'Evidence, Testing and Limitations',
    description: 'Backtesting, forward testing, demo trials, test reports, and simulation limits.',
    ctaPath: '/risk-disclosure',
    ctaLabel: 'Read Risk Disclosure',
  },
  {
    id: 'deployment-and-operation',
    title: 'Deployment and Operation',
    description: 'Terminal uptime, VPS hosting, restarts, pause controls, drawdown rules, and chart data.',
    ctaPath: '/algorithmic-trading-solutions',
    ctaLabel: 'Explore Algo Trading',
  },
  {
    id: 'price-delivery-and-ownership',
    title: 'Price, Delivery and Ownership',
    description: 'Quoting, timelines, MQL5 source code, MQ5 vs EX5 files, bug fixes, and support.',
    ctaPath: '/contact',
    ctaLabel: 'Request a Quote',
  },
  {
    id: 'trust-privacy-and-contact',
    title: 'Trust, Privacy and Contact',
    description: 'Non-custodial boundaries, safe enquiry details, confidentiality, funded accounts, and meetings.',
    ctaPath: '/privacy-policy',
    ctaLabel: 'Review Privacy Policy',
  },
];

export const APPROVED_FAQS = [
  // A. Choosing a service (01–06)
  {
    anchor: 'what-does-qypulse-build',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'What does Qypulse build?',
    answer:
      'Qypulse develops software that turns clearly defined trading rules into tools for MetaTrader 5. A project brief can specify what the software should monitor, which actions it may take and how those actions will be tested.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'qypulse-rsp-relationship',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'How is Qypulse connected to Reverie Synaptic Pulse?',
    answer:
      'The Qypulse website identifies Reverie Synaptic Pulse (RSP) as the business behind the service. Before signing, check which entity will issue the quotation, provide support and invoice you.',
    relatedPath: '/contact',
    relatedLabel: 'Contact Qypulse',
  },
  {
    anchor: 'what-is-an-mt5-expert-advisor',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'What is an MT5 Expert Advisor?',
    answer:
      'An Expert Advisor, or EA, is a program that runs in MetaTrader 5. It follows programmed rules and can monitor conditions, send alerts or request trades when the required permissions are enabled.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'ea-vs-indicator',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'What is the difference between an EA and an indicator?',
    answer:
      'An indicator calculates or displays information. An EA can respond to events and carry out programmed actions. If you only need a visual signal, describe that first so the developer can scope the simpler tool.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'what-is-mql5',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'What is MQL5?',
    answer:
      'MQL5 is the programming language used to create Expert Advisors, indicators and scripts for MetaTrader 5. MT5 is the platform where those tools run.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'alerts-without-automatic-trading',
    topicId: 'choosing-a-service',
    ownerPath: '/faq',
    question: 'Can I request alerts without automatic trading?',
    answer:
      'Specify “alerts only” in the brief and list the delivery channels you need. Ask for a demonstration that triggering an alert sends no order request. Confirm supported channels and external costs in the quote.',
    relatedPath: '/contact',
    relatedLabel: 'Discuss your brief',
  },

  // B. Turning rules into a specification (07–12)
  {
    anchor: 'convert-written-strategy-into-mt5-ea',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'Can you convert my written strategy into an MT5 EA?',
    answer:
      'Send a plain-language description and examples of when the software should act or stay idle. Ambiguous rules need measurable definitions before a developer can estimate the work. Start with a summary and keep confidential details out of the public form.',
    relatedPath: '/contact',
    relatedLabel: 'Send a brief summary',
  },
  {
    anchor: 'what-should-project-brief-contain',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'What should my project brief contain?',
    answer:
      'List the platform, instruments, timeframes, session time zone, data inputs, entry and exit conditions, limits, exceptions and alerts. Include a normal example, a case that should be ignored and what should happen after a restart.',
    relatedPath: '/contact',
    relatedLabel: 'Go to Contact form',
  },
  {
    anchor: 'describe-chart-pattern-rule',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'How do I describe a rule that depends on a chart pattern?',
    answer:
      'Explain the exact prices or indicator values involved, whether the candle must close and what invalidates the pattern. Include two annotated examples, one that qualifies and one that looks similar but fails the rule.',
    relatedPath: '/contact',
    relatedLabel: 'Share a project summary',
  },
  {
    anchor: 'adapt-mt4-or-tradingview-to-mt5',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'Can an existing MT4 tool or TradingView script be adapted for MT5?',
    answer:
      'A feasibility review should compare the original logic, data, platform features and permissions. Share only material you have the right to use. Ask for matching test cases and a list of differences before agreeing to a conversion.',
    relatedPath: '/contact',
    relatedLabel: 'Request a feasibility check',
  },
  {
    anchor: 'one-ea-multiple-instruments',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'Can one EA run on several instruments or timeframes?',
    answer:
      'That depends on its design. Specify the combinations, how simultaneous signals should be handled and whether limits apply to each instrument or the whole account. Include overlapping events in the test plan.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'broker-compatibility',
    topicId: 'turning-rules-into-a-specification',
    ownerPath: '/faq',
    question: 'How do I know whether the software will work with my broker?',
    answer:
      'Check the platform, account type, symbol names, trading hours, order restrictions and demo environment. Ask which combinations were actually tested and request a record of any differences.',
    relatedPath: '/contact',
    relatedLabel: 'Ask about platform compatibility',
  },

  // C. Evidence, testing and limitations (13–18)
  {
    anchor: 'what-does-a-backtest-show',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'What does a backtest show?',
    answer:
      'A backtest runs programmed rules against historical data under selected assumptions. It can reveal how the rules behaved in that sample. The result depends on the data, settings and execution model.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },
  {
    anchor: 'forward-testing-vs-demo-trial',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'How is forward testing different from a demo trial?',
    answer:
      'In the MT5 Strategy Tester, forward testing can evaluate selected parameters on a separate portion of historical data. A demo trial observes the software as new events arrive in a simulated account. Ask which method a report uses.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'ea-test-report-contents',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'What should an EA test report include?',
    answer:
      'Look for the software version, settings, dates, instruments, data source, modelling mode, costs, delays, sample size and failed tests. Ask whether any evaluation data was kept separate from parameter selection and how to reproduce the run.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },
  {
    anchor: 'guarantee-profits-or-win-rate',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'Can Qypulse guarantee profits or a particular win rate?',
    answer:
      'No. Software can be tested against specified behaviour. Future prices, execution and results remain uncertain. A win rate alone omits the size of losses, costs and changes in market conditions.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },
  {
    anchor: 'why-live-differs-from-simulation',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'Why might a live result differ from a simulation?',
    answer:
      'A test uses assumptions. Actual spreads, fees, delays, available prices and rejected orders can differ. Read the test settings and limitations alongside any illustrated result.',
    relatedPath: '/trading-disclaimer',
    relatedLabel: 'Read Trading Disclaimer',
  },
  {
    anchor: 'simulator-figures-vs-client-returns',
    topicId: 'evidence-testing-and-limitations',
    ownerPath: '/faq',
    question: 'Are the figures in the Qypulse simulator actual client returns?',
    answer:
      'The example values are calculated from preset assumptions. They illustrate how the calculator works and do not establish actual client results. Check the assumptions displayed beside the tool before interpreting the output.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },

  // D. Deployment and operation (19–24)
  {
    anchor: 'computer-stay-on',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'Does my computer need to stay on?',
    answer:
      'If the EA runs only on your local terminal, it needs that environment running and connected to process new events. A separately configured hosted terminal can run elsewhere. Confirm which instance is responsible for execution.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'vps-hosting-included',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'Is VPS hosting part of the project?',
    answer:
      'Check whether the quotation includes setup, hosting fees, monitoring, backups and renewal responsibility. Identify who operates the hosting account and who responds if it goes offline.',
    relatedPath: '/contact',
    relatedLabel: 'Confirm hosting in quote',
  },
  {
    anchor: 'connection-drop-or-restart',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'What happens if the connection drops or MT5 restarts?',
    answer:
      'Recovery depends on the implementation. Ask for a test that disconnects and restarts the software, checks current orders and positions, reconciles saved state and records how duplicate actions are prevented.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read technical risks',
  },
  {
    anchor: 'pause-automation',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'Can I pause the automation?',
    answer:
      'Specify a pause control and agree what it should do to new actions, pending orders, existing positions and alerts. Verify each case separately in a demo environment before accepting the feature.',
    relatedPath: '/contact',
    relatedLabel: 'Include pause rules in your brief',
  },
  {
    anchor: 'drawdown-limit-beyond-threshold',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'Does a drawdown limit prevent all losses beyond the threshold?',
    answer:
      'No. A programmed limit can trigger an action when its rules are met. Delays, gaps or rejected requests can affect the final outcome. Confirm the calculation basis, time zone, reset rule and response to a breach.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },
  {
    anchor: 'what-price-does-chart-display',
    topicId: 'deployment-and-operation',
    ownerPath: '/faq',
    question: 'What price does the chart display?',
    answer:
      SITE_FACTS.chartFeed.disclosure,
    relatedPath: '/cookie-policy',
    relatedLabel: 'See external data feed details',
  },

  // E. Price, delivery and ownership (25–30)
  {
    anchor: 'custom-mt5-ea-cost',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'How much does a custom MT5 EA cost?',
    answer:
      'The scope depends on the number of rules, integrations, testing requirements and handover terms. Request an itemised quote showing development, optional services, recurring costs and applicable taxes. The form’s budget choices are only a way to describe your budget.',
    relatedPath: '/contact',
    relatedLabel: 'Request a quote',
  },
  {
    anchor: 'development-timeline',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'How long will development take?',
    answer:
      'Ask for a timeline covering rule confirmation, prototype, testing, review and handover. The estimate should identify any data, access or feedback the team needs before each step. A first response time is separate from a delivery date.',
    relatedPath: '/contact',
    relatedLabel: 'Discuss your timeline',
  },
  {
    anchor: 'source-code-ownership',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'Will I receive the MQL5 source code, and who owns it?',
    answer:
      'Ask the quote to list editable source files, compiled files, dependencies and documentation separately. Confirm the rights to modify, redistribute and reuse the work in the written agreement. Receiving a file alone does not answer every licensing question.',
    relatedPath: '/terms-and-conditions',
    relatedLabel: 'Review Terms & Conditions',
  },
  {
    anchor: 'mq5-vs-ex5-files',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'What is the difference between MQ5 and EX5 files?',
    answer:
      'An MQ5 file contains editable MQL5 source code. An EX5 file is compiled for execution. For a maintainable handover, ask which source files, included files, libraries and build instructions are provided.',
    relatedPath: '/algorithmic-trading-solutions',
    relatedLabel: 'Explore Algo Trading',
  },
  {
    anchor: 'changes-and-bug-fixes',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'How are changes and bug fixes handled?',
    answer:
      'Use the agreed examples as acceptance tests. If a result differs from the specification, document the steps and expected behaviour. Ask how the agreement distinguishes fixing a defect from adding a new rule, and how each is priced.',
    relatedPath: '/contact',
    relatedLabel: 'Ask about scope & changes',
  },
  {
    anchor: 'post-handover-support',
    topicId: 'price-delivery-and-ownership',
    ownerPath: '/faq',
    question: 'What support is available after handover?',
    answer:
      'Check the written support period, channels, hours, response targets and exclusions. Ask how platform updates, new broker requirements and future feature requests will be handled.',
    relatedPath: '/contact',
    relatedLabel: 'Contact Qypulse',
  },

  // F. Trust, privacy and contact (31–36)
  {
    anchor: 'does-qypulse-manage-account-or-take-deposits',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'Does Qypulse manage my account or take deposits?',
    answer:
      'No. Qypulse develops software and does not manage your brokerage account or accept trading deposits. Do not transfer trading funds or send brokerage credentials through it. Confirm responsibilities and permissions in the written scope before connecting any software.',
    relatedPath: '/trading-disclaimer',
    relatedLabel: 'Read Trading Disclaimer',
  },
  {
    anchor: 'what-to-leave-out-of-enquiry-form',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'What information should I leave out of the enquiry form?',
    answer:
      'Leave out passwords, one-time codes, API keys, private keys, broker logins, account numbers and unredacted statements. A high-level summary, platform name and desired behaviour are enough to start a discussion.',
    relatedPath: '/privacy-policy',
    relatedLabel: 'Read Privacy Policy',
  },
  {
    anchor: 'how-to-request-a-quotation',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'How do I request a quotation?',
    answer:
      'Open the contact page, choose the closest service and describe your project, constraints and preferred timeline. Keep the initial message brief. Use the listed contact channel if the form reports an error.',
    relatedPath: '/contact',
    relatedLabel: 'Go to Contact page',
  },
  {
    anchor: 'confidential-strategy-nda',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'Can I discuss a confidential strategy before sharing the full rules?',
    answer:
      'Start with a general description. Ask about confidentiality terms, who can view the details and the approved way to exchange files. Agree on those safeguards before sharing proprietary logic.',
    relatedPath: '/contact',
    relatedLabel: 'Start a general enquiry',
  },
  {
    anchor: 'funded-account-or-broker-rules',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'Can I use an EA with a funded account or a particular broker?',
    answer:
      'Check the provider’s current written rules for that account and obtain clarification where necessary. Technical compatibility alone does not establish permission. No software can guarantee that an account will pass an evaluation.',
    relatedPath: '/risk-disclosure',
    relatedLabel: 'Read Risk Disclosure',
  },
  {
    anchor: 'remote-or-in-person-meetings',
    topicId: 'trust-privacy-and-contact',
    ownerPath: '/faq',
    question: 'Can I work with Qypulse remotely or meet the team in person?',
    answer:
      'Use the contact page to confirm the available meeting format, service area, time zone and supported languages. Confirm an appointment before travelling.',
    relatedPath: '/contact',
    relatedLabel: 'Contact Qypulse',
  },
];

export function getFaqsOwnedBy(path) {
  return APPROVED_FAQS.filter((item) => item.ownerPath === path);
}

export function getFaqHubEntriesByTopic(topicId) {
  return APPROVED_FAQS.filter((item) => item.topicId === topicId);
}
