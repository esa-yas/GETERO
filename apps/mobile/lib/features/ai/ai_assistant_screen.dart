import 'package:flutter/material.dart';

/// Local heuristic replies so the mobile AI screen is useful offline / demo.
String localAiReply(String question) {
  final q = question.toLowerCase();
  if (q.contains('sales') || q.contains('revenue') || q.contains('pipeline')) {
    return 'Revenue dipped ~6% last month. Primary drivers: fewer enterprise deals '
        'closed (win rate 28% → 26%) and two delayed renewals in EMEA. '
        'Suggested actions: re-engage stalled deals >45 days and review discounting '
        'on competitor-priced opportunities.';
  }
  if (q.contains('leave') || q.contains('hr') || q.contains('headcount')) {
    return 'Headcount is 218 (+4 MoM). Six employees are on leave; two pending '
        'approvals need manager action. H1 calibration is 73% complete.';
  }
  if (q.contains('project') || q.contains('delivery') || q.contains('sprint')) {
    return '18 active projects; 2 at risk (HRIS Migration, Mobile offline sync). '
        'Overall on-track rate is 89%. Recommend a cutover rehearsal for HRIS this week.';
  }
  if (q.contains('learn') || q.contains('course') || q.contains('training')) {
    return 'Learning completion is 76% (+3.2%). Security Foundations and Sales '
        'Methodology lead enrollment. 124 learners are overdue on mandatory modules.';
  }
  if (q.contains('churn') || q.contains('retention')) {
    return 'Three accounts score HIGH churn risk: low seat utilization, open '
        'critical tickets, and unpaid invoices. CSM save plans are recommended.';
  }
  if (q.contains('invoice') || q.contains('billing') || q.contains('mrr')) {
    return 'MRR is \$62.4k (+5.1%). Outstanding receivables: \$18.6k across 3 invoices. '
        'Next Enterprise renewal charge is Aug 1.';
  }
  return 'I can analyze sales, people, projects, learning, churn, and billing. '
      'Try: “Show me why sales decreased last month.”';
}

class AiAssistantScreen extends StatefulWidget {
  const AiAssistantScreen({super.key});

  @override
  State<AiAssistantScreen> createState() => _AiAssistantScreenState();
}

class _AiAssistantScreenState extends State<AiAssistantScreen> {
  final _controller = TextEditingController();
  final _scroll = ScrollController();
  final _messages = <(bool isUser, String text)>[
    (
      false,
      'Ask about sales, people, projects, learning, churn, or billing. '
          'Example: “Show me why sales decreased last month.”',
    ),
  ];
  bool _busy = false;

  static const _prompts = [
    'Why did sales decrease last month?',
    'Which projects are at risk?',
    'Show churn risks',
    'Billing summary',
  ];

  Future<void> _send([String? preset]) async {
    final text = (preset ?? _controller.text).trim();
    if (text.isEmpty || _busy) return;
    setState(() {
      _busy = true;
      _messages.add((true, text));
      _controller.clear();
    });
    await Future<void>.delayed(const Duration(milliseconds: 450));
    if (!mounted) return;
    setState(() {
      _messages.add((false, localAiReply(text)));
      _busy = false;
    });
    await Future<void>.delayed(const Duration(milliseconds: 50));
    if (_scroll.hasClients) {
      _scroll.animateTo(
        _scroll.position.maxScrollExtent,
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeOut,
      );
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Assistant')),
      body: Column(
        children: [
          SizedBox(
            height: 48,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              itemCount: _prompts.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, i) {
                return ActionChip(
                  label: Text(_prompts[i], style: const TextStyle(fontSize: 12)),
                  onPressed: _busy ? null : () => _send(_prompts[i]),
                );
              },
            ),
          ),
          Expanded(
            child: ListView.builder(
              controller: _scroll,
              padding: const EdgeInsets.all(16),
              itemCount: _messages.length + (_busy ? 1 : 0),
              itemBuilder: (context, i) {
                if (_busy && i == _messages.length) {
                  return const Align(
                    alignment: Alignment.centerLeft,
                    child: Padding(
                      padding: EdgeInsets.all(12),
                      child: SizedBox(
                        width: 22,
                        height: 22,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      ),
                    ),
                  );
                }
                final (isUser, text) = _messages[i];
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.all(12),
                    constraints: BoxConstraints(
                      maxWidth: MediaQuery.of(context).size.width * 0.82,
                    ),
                    decoration: BoxDecoration(
                      color: isUser
                          ? const Color(0xFF0D9488)
                          : Theme.of(context).colorScheme.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      text,
                      style: TextStyle(color: isUser ? Colors.white : null, height: 1.35),
                    ),
                  ),
                );
              },
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _controller,
                      enabled: !_busy,
                      decoration: const InputDecoration(hintText: 'Ask Getero…'),
                      onSubmitted: (_) => _send(),
                    ),
                  ),
                  IconButton(
                    onPressed: _busy ? null : _send,
                    icon: const Icon(Icons.send),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
