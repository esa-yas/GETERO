import 'package:flutter/material.dart';

class EducationScreen extends StatelessWidget {
  const EducationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Learning')),
      body: ListView(
        children: const [
          ListTile(title: Text('Security Awareness'), subtitle: Text('Progress 80%')),
          ListTile(title: Text('Manager Essentials'), subtitle: Text('Progress 45%')),
        ],
      ),
    );
  }
}
