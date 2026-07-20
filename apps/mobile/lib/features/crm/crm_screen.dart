import 'package:flutter/material.dart';

class CrmScreen extends StatelessWidget {
  const CrmScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('CRM')),
      body: ListView(
        children: const [
          ListTile(title: Text('Acme Retail'), subtitle: Text('Customer · Active')),
          ListTile(title: Text('Northwind Lead'), subtitle: Text('Lead · Qualified')),
          ListTile(title: Text('Globex Opportunity'), subtitle: Text('Deal · Negotiation')),
        ],
      ),
    );
  }
}
