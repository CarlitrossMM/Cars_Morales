import { useNavigate } from 'react-router-dom';

export default function TerminosPage() {
  const navigate = useNavigate();

  const longText = `TÉRMINOS Y CONDICIONES

Por favor lea atentamente estos términos y condiciones antes de utilizar el sitio web y los servicios proporcionados por Cars Morales Qro. Al registrarse o utilizar nuestros servicios, usted acepta cumplir con estos términos.

1. Aceptación de los términos
Al acceder o utilizar el sitio web, usted acepta estar sujeto a estos términos. Si no está de acuerdo con alguno de los términos, por favor no utilice el servicio.

2. Uso del servicio
El uso del sitio y de los servicios debe ser conforme a la ley aplicable. Está prohibido usar la plataforma para actividades ilícitas.

3. Responsabilidad
Cars Morales Qro no se hace responsable por daños indirectos, pérdida de datos o beneficios relacionados con el uso del servicio. La información proporcionada tiene fines informativos.

4. Privacidad
El manejo de datos personales está regulado por nuestra política de privacidad y las leyes aplicables. Consulte la política de privacidad para más detalles.

5. Modificaciones
Cars Morales Qro se reserva el derecho de modificar estos términos en cualquier momento. Las modificaciones se publicarán en esta página.

6. Contacto
Para dudas o aclaraciones sobre estos términos, comuníquese con soporte@carsmorales.example

---

ESTOS TÉRMINOS SON UN EJEMPLO PARA PROPÓSITOS ACADÉMICOS Y DE VEHÍCULO DEMOSTRATIVO. AJUSTE LEGAL RECOMENDADO ANTES DE USO EN PRODUCCIÓN. `;

  return (
    <div style={{ minHeight: '80vh', padding: '2rem', background: '#020617', color: '#e6eef8' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', background: '#071023', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #1f2937' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Términos y Condiciones</h1>

        <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '1rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          {longText}
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
