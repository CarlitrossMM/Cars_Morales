import XMLHttpRequest from 'xhr2';
global.XMLHttpRequest = XMLHttpRequest;

import { doc, setDoc, getDoc, deleteDoc, terminate } from 'firebase/firestore';
import { db } from '../src/services/firebase';

describe('Prueba de Integración Real con Firebase Firestore', () => {
  const testDocId = 'REP_TEST_001';
  const testData = {
    equipo: 'Equipo de Prueba',
    descripcion: 'Reporte generado para prueba de integración real',
    fecha: new Date().toISOString(),
  };

  afterAll(async () => {
    await terminate(db);
  });

  it('debe insertar un documento dummy en "reportes" y luego leerlo confirmando que se guardó', async () => {
    const docRef = doc(db, 'reportes', testDocId);

    // 1. Guardar documento dummy con setDoc
    await setDoc(docRef, testData);

    // 2. Leer documento con getDoc
    const docSnap = await getDoc(docRef);

    // 3. Confirmar que existe y coincide la información
    expect(docSnap.exists()).toBe(true);
    expect(docSnap.data().equipo).toBe(testData.equipo);
    expect(docSnap.data().descripcion).toBe(testData.descripcion);

    // Limpieza posterior opcional
    await deleteDoc(docRef);
  }, 20000);
});
