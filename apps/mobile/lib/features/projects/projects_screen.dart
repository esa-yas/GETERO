import 'package:flutter/material.dart';

class ProjectsScreen extends StatelessWidget {
  const ProjectsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Projects')),
      body: ListView(
        children: const [
          ListTile(title: Text('Platform Rewrite'), subtitle: Text('Sprint 14 · On track')),
          ListTile(title: Text('CRM Mobile'), subtitle: Text('Sprint 3 · At risk')),
        ],
      ),
    );
  }
}
