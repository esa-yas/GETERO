import 'package:flutter/material.dart';

class HrScreen extends StatelessWidget {
  const HrScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('People')),
      body: ListView(
        children: const [
          ListTile(title: Text('Attendance'), subtitle: Text('Clock in/out & timesheets')),
          ListTile(title: Text('Leave'), subtitle: Text('Requests and balances')),
          ListTile(title: Text('Reviews'), subtitle: Text('Performance cycles')),
        ],
      ),
    );
  }
}
