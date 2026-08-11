import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:wear/wear.dart';

void main() {
  runApp(const MaterialApp(
    home: SmartwatchAuthApp(),
    debugShowCheckedModeBanner: false,
  ));
}

class SmartwatchAuthApp extends StatefulWidget {
  const SmartwatchAuthApp({Key? key}) : super(key: key);

  @override
  _SmartwatchAuthAppState createState() => _SmartwatchAuthAppState();
}

class _SmartwatchAuthAppState extends State<SmartwatchAuthApp> {
  final storage = const FlutterSecureStorage();
  String _pinIngresado = '';
  bool _autenticado = false;
  final String _pinCorrectoHash = '1234'; 

  void _validarPin(String digito) {
    setState(() {
      if (_pinIngresado.length < 4) {
        _pinIngresado += digito;
      }
      if (_pinIngresado.length == 4) {
        if (_pinIngresado == _pinCorrectoHash) {
          _autenticado = true;
        } else {
          _pinIngresado = ''; 
        }
      }
    });
  }

  void _cerrarSesion() {
    setState(() {
      _autenticado = false;
      _pinIngresado = '';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Center(
        child: _autenticado ? _pantallaPrincipal() : _pantallaLogin(),
      ),
    );
  }

  Widget _pantallaLogin() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const Icon(Icons.lock_outline, color: Colors.amber, size: 24),
        const SizedBox(height: 5),
        const Text('Ingrese PIN', style: TextStyle(color: Colors.white, fontSize: 12)),
        Text(
          '* ' * _pinIngresado.length,
          style: const TextStyle(color: Colors.greenAccent, fontSize: 20, letterSpacing: 5),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          alignment: WrapAlignment.center,
          children: ['1', '2', '3', '4'].map((numero) => 
            GestureDetector(
              onTap: () => _validarPin(numero),
              child: CircleAvatar(
                radius: 18,
                backgroundColor: Colors.grey[800],
                child: Text(numero, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
              ),
            )
          ).toList(),
        ),
      ],
    );
  }

  Widget _pantallaPrincipal() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const Icon(Icons.favorite, color: Colors.redAccent, size: 30),
        const SizedBox(height: 5),
        const Text('Datos Médicos', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        const Text('Pulsaciones: 75 bpm', style: TextStyle(color: Colors.grey, fontSize: 10)),
        const SizedBox(height: 10),
        ElevatedButton(
          style: ElevatedButton.styleFrom(backgroundColor: Colors.red, minimumSize: const Size(60, 25)),
          onPressed: _cerrarSesion,
          child: const Text('Salir', style: TextStyle(fontSize: 10, color: Colors.white)),
        )
      ],
    );
  }
}
