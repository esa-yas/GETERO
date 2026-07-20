import 'package:flutter/material.dart';

class AnalyticsScreen extends StatelessWidget {
  const AnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Analytics')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          ListTile(title: Text('Revenue MoM'), subtitle: Text('-4.2% vs prior month')),
          ListTile(title: Text('Win rate'), subtitle: Text('31%')),
          ListTile(title: Text('Avg deal cycle'), subtitle: Text('42 days')),
          ListTile(title: Text('Learning completion'), subtitle: Text('68%')),
        ],
      ),
    );
  }
}
