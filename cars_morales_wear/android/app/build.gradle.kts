import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart'; // <-- IMPORTANTE: Sirve para detectar kIsWeb
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wear_plus/wear_plus.dart';

void main() async {
    WidgetsFlutterBinding.ensureInitialized();

    // ASEGÚRATE DE DEJAR AQUÍ TU CONFIGURACIÓN DE FIREBASE (El que arregló el error anterior de options)
    await Firebase.initializeApp(
            // options: const FirebaseOptions(...), <-- Si lo tienes así, déjalo igual
            );

    runApp(const CarsMoralesWearApp());
}

// --- PARCHE MÁGICO PARA WEB ---
// Este widget engaña a Chrome haciéndole creer que es un reloj redondo,
// y si lo corres en un reloj real, usa el sensor de verdad.
class ResponsiveWatchShape extends StatelessWidget {
    final Widget Function(BuildContext, WearShape) builder;
    const ResponsiveWatchShape({super.key, required this.builder});

    @override
    Widget build(BuildContext context) {
        if (kIsWeb) {
            return builder(context, WearShape.round);
        }
        return WatchShape(builder: builder);
    }
}
// ------------------------------

class CarsMoralesWearApp extends StatelessWidget {
    const CarsMoralesWearApp({super.key});

    @override
    Widget build(BuildContext context) {
        return MaterialApp(
            title: 'Cars Morales Wear',
        debugShowCheckedModeBanner: false,
        theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: Colors.black,
        colorScheme: const ColorScheme.dark(
        primary: Color(0xFFF59E0B),
        ),
        ),
        home: ResponsiveWatchShape(
        builder: (context, shape) => const CheckAuthScreen(),
        ),
        );
    }
}

class CheckAuthScreen extends StatefulWidget {
    const CheckAuthScreen({super.key});
    @override
    State<CheckAuthScreen> createState() => _CheckAuthScreenState();
}

class _CheckAuthScreenState extends State<CheckAuthScreen> {
    @override
    void initState() {
        super.initState();
        _checkLoginStatus();
    }

    Future<void> _checkLoginStatus() async {
        final prefs = await SharedPreferences.getInstance();
        final userId = prefs.getString('userId');
        if (!mounted) return;
        if (userId != null) {
            Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => NotificationScreen(userId: userId)));
        } else {
            Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const PinLoginScreen()));
        }
    }

    @override
    Widget build(BuildContext context) => const Scaffold(body: Center(child: CircularProgressIndicator(color: Color(0xFFF59E0B))));
}

class PinLoginScreen extends StatefulWidget {
    const PinLoginScreen({super.key});
    @override
    State<PinLoginScreen> createState() => _PinLoginScreenState();
}

class _PinLoginScreenState extends State<PinLoginScreen> {
    String pin = "";
    bool isLoading = false;

    // AQUI ESTÁ LA MAGIA DE LA IP: Detecta si es Chrome o Emulador
   /* final String backendUrl = kIsWeb
    ? "http://localhost:8080/api/auth/wearable/login"
    : "http://10.0.2.2:8080/api/auth/wearable/login";
*/ //Mejor pasamos directo al localhost
    final String backendUrl = "http://localhost:8080/api/auth/wearable/login";

    void _onKeyPress(String digit) {
        if (pin.length < 4) {
            setState(() => pin += digit);
            if (pin.length == 4) _verifyPin();
        }
    }

    void _onDelete() {
        if (pin.isNotEmpty) setState(() => pin = pin.substring(0, pin.length - 1));
    }

    Future<void> _verifyPin() async {
        setState(() => isLoading = true);
        try {
            final response = await http.post(
                Uri.parse(backendUrl),
                headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'pin': pin}),
            );

            if (response.statusCode == 200) {
                final data = jsonDecode(response.body);
                final String userId = data['userId'].toString();
                final prefs = await SharedPreferences.getInstance();
                await prefs.setString('userId', userId);

                if (!mounted) return;
                Navigator.pushReplacement(
                    context,
                    MaterialPageRoute(builder: (_) => NotificationScreen(userId: userId)),
                );
            } else {
                _showError("PIN Incorrecto");
            }
        } catch (e) {
            _showError("Error de red");
        } finally {
            if (mounted) setState(() => isLoading = false);
        }
    }

    void _showError(String msg) {
        setState(() => pin = "");
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(msg, style: const TextStyle(fontSize: 10)), backgroundColor: Colors.redAccent),
        );
    }

    @override
    Widget build(BuildContext context) {
        return ResponsiveWatchShape(
            builder: (context, shape) {
            return Scaffold(
                body: Padding(
                        padding: EdgeInsets.all(shape == WearShape.round ? 12.0 : 4.0),
            child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
            const Text('CARS MORALES', style: TextStyle(color: Color(0xFFF59E0B), fontSize: 9, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Row(
                mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(4, (i) => Container(
            margin: const EdgeInsets.symmetric(horizontal: 2),
            width: 8, height: 8,
            decoration: BoxDecoration(shape: BoxShape.circle, color: i < pin.length ? const Color(0xFFF59E0B) : Colors.grey[800]),
            )),
            ),
            const SizedBox(height: 6),
            if (isLoading)
                const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Color(0xFFF59E0B), strokeWidth: 2))
            else
            Expanded(
                child: GridView.count(
                    crossAxisCount: 3,
            childAspectRatio: 1.5,
            mainAxisSpacing: 2,
            crossAxisSpacing: 2,
            children: [
            ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
            (val) => TextButton(
            onPressed: () => _onKeyPress(val),
            child: Text(val, style: const TextStyle(fontSize: 13, color: Colors.white)),
            ),
            ),
            const SizedBox(),
            TextButton(
                onPressed: () => _onKeyPress('0'),
            child: const Text('0', style: TextStyle(fontSize: 13, color: Colors.white)),
            ),
            IconButton(
                onPressed: _onDelete,
                icon: const Icon(Icons.backspace, size: 12, color: Colors.redAccent),
            ),
            ],
            ),
            ),
            ],
            ),
            ),
            );
        },
        );
    }
}

class NotificationScreen extends StatelessWidget {
    final String userId;
    const NotificationScreen({super.key, required this.userId});

    @override
    Widget build(BuildContext context) {
        final DatabaseReference ref = FirebaseDatabase.instance.ref('wearable_notifications/$userId');

        return ResponsiveWatchShape(
            builder: (context, shape) {
            return Scaffold(
                body: StreamBuilder(
                        stream: ref.onValue,
            builder: (context, AsyncSnapshot<DatabaseEvent> snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
                return const Center(child: CircularProgressIndicator(color: Color(0xFFF59E0B)));
            }

            if (!snapshot.hasData || snapshot.data!.snapshot.value == null) {
            return const Center(child: Text('Sin alertas 🚗', style: TextStyle(fontSize: 10, color: Colors.grey)));
        }

            final map = snapshot.data!.snapshot.value as Map<dynamic, dynamic>;
            final notifications = map.values.toList();

            return ListView.builder(
                padding: EdgeInsets.symmetric(
                    vertical: shape == WearShape.round ? 35 : 10,
            horizontal: 10,
            ),
            itemCount: notifications.length,
            itemBuilder: (context, index) {
            final item = Map<String, dynamic>.from(notifications[index]);
            return Card(
                color: Colors.grey[900],
            margin: const EdgeInsets.only(bottom: 6),
            shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
            side: const BorderSide(color: Color(0xFFF59E0B))
            ),
            child: Padding(
            padding: const EdgeInsets.all(8.0),
            child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
            Text(item['title'] ?? 'Aviso', style: const TextStyle(color: Colors.greenAccent, fontSize: 10, fontWeight: FontWeight.bold)),
            Text(item['vehicleModel'] ?? '', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600)),
            Text(item['message'] ?? '', style: const TextStyle(fontSize: 9, color: Colors.white70)),
            ],
            ),
            ),
            );
        },
            );
        },
            ),
            );
        },
        );
    }
}