import 'package:flutter_test/flutter_test.dart';
import 'package:getero_mobile/main.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  testWidgets('Getero app boots to login brand', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: GeteroApp()));
    await tester.pumpAndSettle();
    expect(find.text('Getero'), findsWidgets);
  });
}
