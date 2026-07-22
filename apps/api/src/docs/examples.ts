/**
 * OpenAPI example payloads for Getero API documentation.
 * Reference these in route schema `examples` blocks or Swagger UI descriptions.
 */

// ---------------------------------------------------------------------------
// Billing
// ---------------------------------------------------------------------------

export const billingExamples = {
  createPlan: {
    summary: "Enterprise monthly plan",
    value: {
      code: "enterprise-monthly",
      name: "Enterprise",
      description: "Full platform access with AI, analytics, and priority support.",
      interval: "MONTHLY",
      amountCents: 9900,
      currency: "USD",
      trialDays: 14,
      seatLimit: 500,
      features: {
        aiAssistant: true,
        advancedAnalytics: true,
        sso: true,
        auditLogRetentionDays: 365,
        webhookEndpoints: 25,
      },
      isPublic: true,
      isActive: true,
    },
  },

  planResponse: {
    summary: "Plan record",
    value: {
      id: "plan_ent_mo",
      organizationId: null,
      code: "enterprise-monthly",
      name: "Enterprise",
      interval: "MONTHLY",
      amountCents: 9900,
      currency: "USD",
      trialDays: 14,
      seatLimit: 500,
      isPublic: true,
      isActive: true,
      createdAt: "2026-01-15T10:00:00.000Z",
      updatedAt: "2026-07-01T08:30:00.000Z",
    },
  },

  createSubscription: {
    summary: "New subscription on Growth plan",
    value: {
      planId: "plan_growth_yr",
      quantity: 45,
      trialEndsAt: "2026-08-15T00:00:00.000Z",
      metadata: {
        salesOwner: "usr_sam_okonkwo",
        contractRef: "MSA-2026-0142",
        billingContact: "finance@acme.industrial",
      },
    },
  },

  subscriptionResponse: {
    summary: "Active subscription",
    value: {
      id: "sub_acme_001",
      organizationId: "org_acme",
      planId: "plan_enterprise_mo",
      status: "ACTIVE",
      quantity: 120,
      currentPeriodStart: "2026-07-01T00:00:00.000Z",
      currentPeriodEnd: "2026-08-01T00:00:00.000Z",
      cancelAtPeriodEnd: false,
      trialEndsAt: null,
      metadata: { poNumber: "PO-77821" },
    },
  },

  cancelSubscription: {
    summary: "Cancel at period end",
    value: { atPeriodEnd: true },
  },

  createInvoice: {
    summary: "Manual invoice with line items",
    value: {
      subscriptionId: "sub_acme_001",
      dueAt: "2026-08-15T00:00:00.000Z",
      currency: "USD",
      lineItems: [
        {
          description: "Enterprise seats (120 × $99/mo)",
          quantity: 120,
          unitCents: 9900,
        },
        {
          description: "AI usage overage — July 2026",
          quantity: 1,
          unitCents: 45000,
        },
      ],
      metadata: { department: "Finance", approver: "usr_fatima_noor" },
    },
  },

  invoiceResponse: {
    summary: "Paid invoice",
    value: {
      id: "inv_2026_07_001",
      organizationId: "org_acme",
      subscriptionId: "sub_acme_001",
      number: "INV-2026-07142",
      status: "PAID",
      subtotalCents: 1233000,
      taxCents: 98640,
      totalCents: 1331640,
      currency: "USD",
      paidAt: "2026-07-05T14:22:11.000Z",
      dueAt: "2026-07-15T00:00:00.000Z",
    },
  },

  billingSummary: {
    summary: "Organization billing dashboard metrics",
    value: {
      mrrCents: 1188000,
      arrCents: 14256000,
      outstandingCents: 1331640,
      outstandingCount: 2,
      seatUsage: { used: 118, limit: 120 },
      nextInvoiceAt: "2026-08-01T00:00:00.000Z",
      paymentMethod: { brand: "visa", last4: "4242", expMonth: 12, expYear: 2028 },
    },
  },
} as const;

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

export const calendarExamples = {
  createEvent: {
    summary: "Customer QBR with attendees",
    value: {
      title: "Meridian Aerospace — Q3 Business Review",
      description: "Review adoption metrics, expansion roadmap, and renewal timeline.",
      location: "Zoom",
      meetingUrl: "https://meet.example.com/meridian-q3-qbr",
      startAt: "2026-08-12T15:00:00.000Z",
      endAt: "2026-08-12T16:00:00.000Z",
      allDay: false,
      timezone: "America/New_York",
      status: "CONFIRMED",
      visibility: "PRIVATE",
      entityType: "customer",
      entityId: "cus_meridian_01",
      attendeeIds: ["usr_sam_okonkwo", "usr_isabelle_moreau", "usr_ravi_patel"],
      metadata: {
        dealId: "deal_7",
        agenda: ["Usage review", "Expansion seats", "Renewal terms"],
      },
    },
  },

  recurringEvent: {
    summary: "Weekly standup with RRULE",
    value: {
      title: "Revenue team standup",
      startAt: "2026-07-28T14:00:00.000Z",
      endAt: "2026-07-28T14:30:00.000Z",
      timezone: "America/New_York",
      recurrenceRule: "FREQ=WEEKLY;BYDAY=MO;COUNT=12",
      attendeeIds: ["usr_helena_ruiz", "usr_sam_okonkwo", "usr_leah_kim"],
    },
  },

  eventResponse: {
    summary: "Event with RSVP summary",
    value: {
      id: "evt_qbr_meridian",
      organizationId: "org_acme",
      title: "Meridian Aerospace — Q3 Business Review",
      startAt: "2026-08-12T15:00:00.000Z",
      endAt: "2026-08-12T16:00:00.000Z",
      status: "CONFIRMED",
      visibility: "PRIVATE",
      attendees: [
        { userId: "usr_sam_okonkwo", status: "ACCEPTED", isOptional: false },
        { userId: "usr_isabelle_moreau", status: "ACCEPTED", isOptional: false },
        { userId: "usr_ravi_patel", status: "INVITED", isOptional: true },
      ],
    },
  },

  addAttendee: {
    summary: "Add optional attendee",
    value: { userId: "usr_kenji_watanabe", isOptional: true },
  },

  rsvp: {
    summary: "Accept invitation",
    value: { status: "ACCEPTED" },
  },

  listEventsQuery: {
    summary: "Events for a deal in August",
    value: {
      from: "2026-08-01T00:00:00.000Z",
      to: "2026-08-31T23:59:59.000Z",
      entityType: "deal",
      entityId: "deal_7",
      page: 1,
      limit: 50,
    },
  },
} as const;

// ---------------------------------------------------------------------------
// Webhooks
// ---------------------------------------------------------------------------

export const webhookExamples = {
  createEndpoint: {
    summary: "CRM and billing event subscription",
    value: {
      url: "https://integrations.acme.industrial/hooks/getero",
      events: [
        "crm.deal.won",
        "crm.deal.lost",
        "crm.customer.status_changed",
        "billing.invoice.paid",
        "billing.subscription.updated",
      ],
      description: "Acme ERP sync — production",
      isActive: true,
    },
  },

  endpointResponse: {
    summary: "Registered endpoint with secret",
    value: {
      id: "wh_ep_acme_prod",
      organizationId: "org_acme",
      url: "https://integrations.acme.industrial/hooks/getero",
      events: ["crm.deal.won", "billing.invoice.paid"],
      isActive: true,
      secretPrefix: "whsec_a1b2",
      createdAt: "2026-03-01T09:00:00.000Z",
      lastDeliveryAt: "2026-07-21T18:44:02.000Z",
    },
  },

  updateEndpoint: {
    summary: "Pause deliveries during maintenance",
    value: { isActive: false },
  },

  testDelivery: {
    summary: "Send ping event to verify signature",
    value: {
      endpointId: "wh_ep_acme_prod",
      event: "ping",
      payload: { source: "getero-admin", requestedBy: "usr_demo" },
    },
  },

  deliveryPayload: {
    summary: "Outbound webhook envelope",
    value: {
      id: "wh_del_982734",
      event: "crm.deal.won",
      createdAt: "2026-07-20T11:05:33.000Z",
      organizationId: "org_acme",
      data: {
        dealId: "deal_6",
        title: "Analytics pack",
        company: "Vertex Energy",
        valueCents: 3800000,
        ownerId: "usr_leah_kim",
        closedAt: "2026-07-20T11:05:00.000Z",
      },
    },
  },

  deliveryListQuery: {
    summary: "Failed deliveries for an endpoint",
    value: {
      endpointId: "wh_ep_acme_prod",
      status: "FAILED",
      page: 1,
      limit: 25,
    },
  },

  signatureHeaders: {
    summary: "Headers sent with each delivery",
    value: {
      "X-Getero-Event": "crm.deal.won",
      "X-Getero-Delivery-Id": "wh_del_982734",
      "X-Getero-Timestamp": "1721475933",
      "X-Getero-Signature": "v1=8f3c2a1b9e7d6c5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0",
    },
  },
} as const;

/** Combined export for OpenAPI `components.examples` registration. */
export const openApiExamples = {
  ...Object.fromEntries(
    Object.entries(billingExamples).map(([key, ex]) => [`billing.${key}`, ex]),
  ),
  ...Object.fromEntries(
    Object.entries(calendarExamples).map(([key, ex]) => [`calendar.${key}`, ex]),
  ),
  ...Object.fromEntries(
    Object.entries(webhookExamples).map(([key, ex]) => [`webhooks.${key}`, ex]),
  ),
} as const;

export type OpenApiExampleKey = keyof typeof openApiExamples;
