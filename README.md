# AquaConta

Sistema contable tipo SaaS para un emprendimiento autónomo, con dashboard mensual, registro de ingresos y gastos, cálculo orientativo de IVA e IRPF, cierre mensual y exportación CSV.

## Cómo abrirlo

Abre `index.html` en tu navegador o usa el servidor local que queda preparado en:

```text
http://localhost:4173/index.html
```

## Qué incluye

- Dashboard mensual con ingresos, gastos, liquidez y beneficio neto estimado.
- Registro de movimientos con base imponible, estado cobrado/pagado y pendiente.
- Configuración de IVA: 21%, 10%, 4% o 0%.
- Configuración de IRPF: 15%, 7% o 0%.
- Cálculo de IVA repercutido, IVA soportado, IVA a liquidar e IRPF retenido.
- Gráfico de resultado de los últimos seis meses.
- Datos guardados en el navegador con `localStorage`.
- Exportación CSV del mes seleccionado.

Los cálculos fiscales son una ayuda operativa y no sustituyen el criterio de una asesoría.
