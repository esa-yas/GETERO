import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../data/repositories/billing_repository.dart';
import '../../shared/models/invoice.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/metric_row.dart';
import '../../shared/widgets/section_header.dart';
import '../../shared/widgets/status_chip.dart';

/// Demo billing data shown when the API is unreachable.
BillingSummary get _demoSummary => const BillingSummary(
      mrrCents: 6240000,
      arrCents: 74880000,
      outstandingInvoiceCount: 3,
      outstandingCents: 1860000,
      lifetimePaidCents: 41200000,
      activeSubscriptions: 42,
    );

const _demoInvoices = [
  Invoice(
    id: 'inv-1',
    number: 'INV-2026-1042',
    status: 'PAID',
    totalCents: 1240000,
    issuedAt: null,
    paidAt: null,
  ),
  Invoice(
    id: 'inv-2',
    number: 'INV-2026-1043',
    status: 'OPEN',
    totalCents: 620000,
    dueAt: null,
  ),
  Invoice(
    id: 'inv-3',
    number: 'INV-2026-1044',
    status: 'OPEN',
    totalCents: 620000,
    dueAt: null,
  ),
  Invoice(
    id: 'inv-4',
    number: 'INV-2026-1038',
    status: 'OVERDUE',
    totalCents: 310000,
    dueAt: null,
  ),
  Invoice(
    id: 'inv-5',
    number: 'INV-2026-1031',
    status: 'PAID',
    totalCents: 2480000,
  ),
];

class BillingScreen extends ConsumerStatefulWidget {
  const BillingScreen({super.key});

  @override
  ConsumerState<BillingScreen> createState() => _BillingScreenState();
}

class _BillingScreenState extends ConsumerState<BillingScreen> {
  BillingSummary _summary = _demoSummary;
  List<Invoice> _invoices = _demoInvoices;
  bool _loading = true;
  bool _usingDemo = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final repo = ref.read(billingRepositoryProvider);
    final summaryResult = await repo.summary();
    final invoicesResult = await repo.invoices();

    if (!mounted) return;

    summaryResult.when(
      success: (s) {
        _summary = s;
        _usingDemo = false;
      },
      failure: (_) {},
    );
    invoicesResult.when(
      success: (page) {
        if (page.items.isNotEmpty) {
          _invoices = page.items;
          _usingDemo = false;
        }
      },
      failure: (_) {},
    );

    setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Billing'),
        actions: [
          if (_usingDemo)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: Chip(
                label: const Text('Demo', style: TextStyle(fontSize: 11)),
                backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                side: BorderSide.none,
                visualDensity: VisualDensity.compact,
              ),
            ),
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loading ? null : _load,
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Text(
                    'Revenue & receivables',
                    style: theme.textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Subscription MRR, outstanding invoices, and payment history.',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.onSurface.withValues(alpha: 0.65),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: KpiCard(
                          label: 'MRR',
                          value: Formatters.currencyFromCents(_summary.mrrCents),
                          delta: '+5.1%',
                          trend: 'up',
                          icon: Icons.autorenew,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: KpiCard(
                          label: 'ARR',
                          value: Formatters.currencyFromCents(_summary.arrCents),
                          delta: '+11.4%',
                          trend: 'up',
                          icon: Icons.trending_up,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: KpiCard(
                          label: 'Outstanding',
                          value: Formatters.currencyFromCents(_summary.outstandingCents),
                          delta: '${_summary.outstandingInvoiceCount} invoices',
                          trend: 'down',
                          icon: Icons.receipt_long_outlined,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: KpiCard(
                          label: 'Lifetime paid',
                          value: Formatters.currencyFromCents(_summary.lifetimePaidCents),
                          icon: Icons.payments_outlined,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      child: Column(
                        children: [
                          MetricRow(
                            label: 'Active subscriptions',
                            value: '${_summary.activeSubscriptions}',
                            icon: Icons.group_outlined,
                          ),
                          Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                          MetricRow(
                            label: 'Next renewal',
                            value: 'Aug 1, 2026',
                            icon: Icons.event_outlined,
                          ),
                          Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                          MetricRow(
                            label: 'Payment method',
                            value: 'Visa ···· 4242',
                            icon: Icons.credit_card_outlined,
                          ),
                          Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                          MetricRow(
                            label: 'Collection rate',
                            value: '96.2%',
                            icon: Icons.check_circle_outline,
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () {},
                          icon: const Icon(Icons.add_card_outlined, size: 18),
                          label: const Text('Update card'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () {},
                          icon: const Icon(Icons.receipt_long_outlined, size: 18),
                          label: const Text('Download all'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  SectionHeader(
                    title: 'Invoices',
                    subtitle: '${_invoices.length} recent',
                    actionLabel: 'Filter',
                    onAction: () {},
                  ),
                  ..._invoices.map((inv) => _InvoiceTile(invoice: inv)),
                ],
              ),
            ),
    );
  }
}

class _InvoiceTile extends StatelessWidget {
  const _InvoiceTile({required this.invoice});
  final Invoice invoice;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final status = invoice.isOverdue ? 'OVERDUE' : invoice.status;

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        leading: CircleAvatar(
          backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
          child: Icon(Icons.receipt_outlined, color: AppTheme.teal, size: 20),
        ),
        title: Text(invoice.number),
        subtitle: Text(
          invoice.isPaid
              ? 'Paid ${Formatters.date(invoice.paidAt ?? invoice.issuedAt)}'
              : 'Due ${Formatters.date(invoice.dueAt ?? invoice.issuedAt)}',
          style: theme.textTheme.bodySmall,
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              Formatters.currencyFromCents(invoice.totalCents),
              style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 4),
            StatusChip(status: status),
          ],
        ),
        onTap: () {},
      ),
    );
  }
}
