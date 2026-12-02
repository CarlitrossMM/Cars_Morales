import 'dart:async'; // Necesario para StreamSubscription
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wear_plus/wear_plus.dart';
import 'firebase_options.dart'; // Importamos las opciones generadas

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  runApp(const CarsMoralesWearApp());
}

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
      home: kIsWeb 
        ? const CheckAuthScreen() 
        : WatchShape(
            builder: (context, shape, child) => const CheckAuthScreen(),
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
  // Backend en Render: usar la URL desplegada tanto en emulador como en web
  final String backendUrl = "https://cars-morales-backend.onrender.com/api/auth/wearable/login";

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
    if (kIsWeb) {
      return _buildContent(context, WearShape.square);
    }
    return WatchShape(
      builder: (context, shape, child) => _buildContent(context, shape),
    );
  }

  Widget _buildContent(BuildContext context, WearShape shape) {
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
  }
}

class NotificationScreen extends StatefulWidget {
  final String userId;
  const NotificationScreen({super.key, required this.userId});

  @override
  State<NotificationScreen> createState() => _NotificationScreenState();
}

class _NotificationScreenState extends State<NotificationScreen> {
  List<dynamic> _vehicles = [];
  bool _isLoading = true;
  String? _errorMessage;
  StreamSubscription? _notificationSubscription;
  Timer? _refreshTimer; // Timer para el refresco automático
  final Set<String> _shownNotifications = {}; // Para evitar duplicar alertas

  @override
  void initState() {
    super.initState();
    _fetchVehicles(); // Carga inicial
    _setupFirebaseListener();
    
    // Configurar refresco automático cada 5 segundos
    _refreshTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
      _fetchVehicles(isRefresh: true);
    });
  }

  @override
  void dispose() {
    _notificationSubscription?.cancel();
    _refreshTimer?.cancel(); // Limpiar el timer al cerrar la pantalla
    super.dispose();
  }

  // 1. Carga inicial vía HTTP con opción de refresco silencioso
  Future<void> _fetchVehicles({bool isRefresh = false}) async {
    final baseUrl = "https://cars-morales-backend.onrender.com";
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/wearable/vehicles/${widget.userId}'),
      );

      if (response.statusCode == 200) {
        if (!mounted) return;
        setState(() {
          _vehicles = jsonDecode(response.body);
          _isLoading = false;
          _errorMessage = null; // Limpiar errores si la conexión se recupera
        });
      } else {
        if (!isRefresh) {
          setState(() {
            _errorMessage = "Error al cargar vehículos (${response.statusCode})";
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      // Solo mostramos error crítico si es la primera carga
      if (!isRefresh && _vehicles.isEmpty) {
        setState(() {
          _errorMessage = "Error de conexión con el servidor";
          _isLoading = false;
        });
      }
    }
  }

  // 2. Listener de Firebase en segundo plano
  void _setupFirebaseListener() {
    final DatabaseReference ref = FirebaseDatabase.instance.ref('wearable_notifications/${widget.userId}');

    _notificationSubscription = ref.onValue.listen((event) {
      if (!event.snapshot.exists) return;

      final data = event.snapshot.value;
      if (data is Map) {
        data.forEach((key, value) {
          final notification = Map<String, dynamic>.from(value);
          final String status = notification['status'] ?? '';
          final String vehicleId = notification['vehicleId']?.toString() ?? key;

          // Si el estado es 'Listo' o 'READY' y no hemos avisado aún
          if ((status.toLowerCase() == 'listo' || status.toUpperCase() == 'READY') && !_shownNotifications.contains(vehicleId)) {
            _shownNotifications.add(vehicleId);
            _showReadyDialog(notification['vehicleModel'] ?? 'Tu vehículo');
          }
        });
      }
    });
  }

  void _showReadyDialog(String model) {
    if (!mounted) return;
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.grey[900],
        title: const Text('¡Vehículo Listo!', style: TextStyle(color: Color(0xFFF59E0B), fontSize: 14)),
        content: Text('Tu $model ya puede ser recogido.', style: const TextStyle(color: Colors.white, fontSize: 12)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('OK', style: TextStyle(color: Colors.greenAccent)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (kIsWeb) {
      return _buildScaffold(context, WearShape.square);
    }
    return WatchShape(
      builder: (context, shape, child) => _buildScaffold(context, shape),
    );
  }

  Widget _buildScaffold(BuildContext context, WearShape shape) {
    return Scaffold(
      appBar: shape == WearShape.round ? null : AppBar(
        title: const Text('Mis Vehículos', style: TextStyle(fontSize: 12)),
        backgroundColor: Colors.black,
        centerTitle: true,
      ),
      body: _buildBody(shape),
    );
  }

  Widget _buildBody(WearShape shape) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator(color: Color(0xFFF59E0B)));
    }

    if (_errorMessage != null) {
      return Center(child: Text(_errorMessage!, style: const TextStyle(color: Colors.redAccent, fontSize: 10)));
    }

    if (_vehicles.isEmpty) {
      return const Center(child: Text('No tienes vehículos registrados', style: TextStyle(color: Colors.grey, fontSize: 10)));
    }

    return ListView.builder(
      padding: EdgeInsets.symmetric(
        vertical: shape == WearShape.round ? 30 : 10,
        horizontal: 10,
      ),
      itemCount: _vehicles.length,
      itemBuilder: (context, index) {
        final v = _vehicles[index];
        return Card(
          color: Colors.grey[900],
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
            side: BorderSide(color: (v['status'] == 'Listo' || v['status'] == 'READY') ? Colors.greenAccent : const Color(0xFFF59E0B), width: 0.5),
          ),
          child: ListTile(
            dense: true,
            title: Text(v['model'] ?? 'Vehículo', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
            subtitle: Text('Estado: ${v['status'] == 'READY' ? 'Listo para entrega' : v['status']}', style: TextStyle(color: (v['status'] == 'Listo' || v['status'] == 'READY') ? Colors.greenAccent : Colors.white70, fontSize: 9)),
            trailing: (v['status'] == 'Listo' || v['status'] == 'READY') ? const Icon(Icons.check_circle, color: Colors.greenAccent, size: 14) : null,
          ),
        );
      },
    );
  }
}
