import random
import math


def uniforme(rnd, min_val, max_val):
    """Genera un valor con distribución uniforme a partir de un RND."""
    return min_val + rnd * (max_val - min_val)


def exponencial(rnd, media):
    """Genera un valor con distribución exponencial a partir de un RND."""
    return -media * math.log(1 - rnd)


def simular(params):
    """
    Ejecuta la simulación Monte Carlo del proceso matutino.
    Trabaja con solo 2 filas en memoria (actual y anterior para acumuladores).
    Retorna solo las filas en el rango [fila_inicio, fila_inicio+200] + fila N.
    """
    N = int(params.get('n', 100000))
    fila_inicio = int(params.get('fila_inicio', 1))

    # Probabilidades de estrategia
    prob_suave = float(params.get('prob_suave', 0.30))
    prob_insistente = float(params.get('prob_insistente', 0.50))
    # prob_luz = 1 - prob_suave - prob_insistente

    # Tiempos base de despertar (parametrizables)
    tb_suave = float(params.get('tiempo_base_suave', 10))
    tb_insistente = float(params.get('tiempo_base_insistente', 7))
    tb_luz = float(params.get('tiempo_base_luz', 5))

    # Pausa intermedia
    prob_pausa = float(params.get('prob_pausa', 0.70))
    pausa_min = float(params.get('pausa_min', 5))
    pausa_max = float(params.get('pausa_max', 7))

    # Reacción demorada
    prob_reaccion = float(params.get('prob_reaccion', 0.35))
    factor_incremento = float(params.get('factor_incremento', 1.75))

    # Rutinas
    rutina_min = float(params.get('rutina_min', 5))
    rutina_max = float(params.get('rutina_max', 10))

    # Demora extra
    prob_extra = float(params.get('prob_extra', 0.25))
    media_extra = float(params.get('media_extra', 8))

    # Umbral para "llegar tarde"
    umbral_tarde = float(params.get('umbral_tarde', 45))

    # --- Acumuladores (solo se mantienen 2 valores: anterior y actual) ---
    acum_tiempo_total = 0.0
    cont_pausa_y_extra = 0
    cont_sin_pausa_ni_extra = 0
    max_tiempo = None
    min_tiempo = None
    cont_llega_tarde = 0
    cont_reaccion_demorada = 0
    acum_tiempo_rutinas = 0.0

    filas_resultado = []
    fila_fin = fila_inicio + 200

    for dia in range(1, N + 1):
        # ===== 1. DESPERTAR =====
        rnd_estrategia = random.random()
        if rnd_estrategia < prob_suave:
            estrategia = "Suave"
            tiempo_base = tb_suave
        elif rnd_estrategia < prob_suave + prob_insistente:
            estrategia = "Insistente"
            tiempo_base = tb_insistente
        else:
            estrategia = "Luz"
            tiempo_base = tb_luz

        # ===== 2. PAUSA INTERMEDIA =====
        rnd_pausa = random.random()
        hay_pausa = rnd_pausa < prob_pausa
        if hay_pausa:
            rnd_tiempo_pausa = random.random()
            tiempo_pausa = uniforme(rnd_tiempo_pausa, pausa_min, pausa_max)
        else:
            rnd_tiempo_pausa = None
            tiempo_pausa = 0.0

        # ===== 3. REACCIÓN DEMORADA =====
        if estrategia in ("Insistente", "Luz"):
            rnd_reaccion = random.random()
            reaccion_demorada = rnd_reaccion < prob_reaccion
            if reaccion_demorada:
                tiempo_despertar = tiempo_base * factor_incremento
            else:
                tiempo_despertar = tiempo_base
        else:
            rnd_reaccion = None
            reaccion_demorada = None  # N/A para Suave
            tiempo_despertar = tiempo_base

        # ===== 4. RUTINAS =====
        rnd_vestirse = random.random()
        tiempo_vestirse = uniforme(rnd_vestirse, rutina_min, rutina_max)

        rnd_desayunar = random.random()
        tiempo_desayunar = uniforme(rnd_desayunar, rutina_min, rutina_max)

        rnd_higienizarse = random.random()
        tiempo_higienizarse = uniforme(rnd_higienizarse, rutina_min, rutina_max)

        tiempo_rutinas = tiempo_vestirse + tiempo_desayunar + tiempo_higienizarse

        # ===== 5. DEMORA EXTRA =====
        rnd_extra = random.random()
        hay_extra = rnd_extra < prob_extra
        if hay_extra:
            rnd_tiempo_extra = random.random()
            tiempo_extra = exponencial(rnd_tiempo_extra, media_extra)
        else:
            rnd_tiempo_extra = None
            tiempo_extra = 0.0

        # ===== 6. TIEMPO TOTAL =====
        tiempo_total = (tiempo_despertar + tiempo_pausa +
                        tiempo_rutinas + tiempo_extra)

        # ===== 7. ACTUALIZAR ACUMULADORES =====
        acum_tiempo_total += tiempo_total

        if hay_pausa and hay_extra:
            cont_pausa_y_extra += 1
        if not hay_pausa and not hay_extra:
            cont_sin_pausa_ni_extra += 1

        if max_tiempo is None or tiempo_total > max_tiempo:
            max_tiempo = tiempo_total
        if min_tiempo is None or tiempo_total < min_tiempo:
            min_tiempo = tiempo_total

        if tiempo_total > umbral_tarde:
            cont_llega_tarde += 1
        if reaccion_demorada is True:
            cont_reaccion_demorada += 1

        acum_tiempo_rutinas += tiempo_rutinas

        # ===== 8. GUARDAR FILA SI ESTÁ EN RANGO =====
        guardar = (fila_inicio <= dia <= fila_fin) or (dia == N)
        # Evitar duplicado si N está dentro del rango
        if dia == N and fila_inicio <= dia <= fila_fin:
            guardar = False  # ya fue guardada arriba
            # Corrección: si N está en rango, se guarda una vez con la condición del rango
            guardar = True  # se guarda por la condición del rango, no duplica

        if (fila_inicio <= dia <= fila_fin) or (dia == N and dia > fila_fin):
            fila = {
                'dia': dia,
                'rnd_estrategia': round(rnd_estrategia, 4),
                'estrategia': estrategia,
                'rnd_pausa': round(rnd_pausa, 4),
                'hay_pausa': "Sí" if hay_pausa else "No",
                'rnd_tiempo_pausa': round(rnd_tiempo_pausa, 4) if rnd_tiempo_pausa is not None else "",
                'tiempo_pausa': round(tiempo_pausa, 2),
                'rnd_reaccion': round(rnd_reaccion, 4) if rnd_reaccion is not None else "",
                'reaccion_demorada': ("Sí" if reaccion_demorada else "No") if reaccion_demorada is not None else "N/A",
                'tiempo_despertar': round(tiempo_despertar, 2),
                'rnd_vestirse': round(rnd_vestirse, 4),
                'tiempo_vestirse': round(tiempo_vestirse, 2),
                'rnd_desayunar': round(rnd_desayunar, 4),
                'tiempo_desayunar': round(tiempo_desayunar, 2),
                'rnd_higienizarse': round(rnd_higienizarse, 4),
                'tiempo_higienizarse': round(tiempo_higienizarse, 2),
                'rnd_extra': round(rnd_extra, 4),
                'hay_extra': "Sí" if hay_extra else "No",
                'rnd_tiempo_extra': round(rnd_tiempo_extra, 4) if rnd_tiempo_extra is not None else "",
                'tiempo_extra': round(tiempo_extra, 2),
                'tiempo_total_dia': round(tiempo_total, 2),
                # Acumuladores requeridos
                'acum_tiempo_total': round(acum_tiempo_total, 2),
                'promedio_tiempo': round(acum_tiempo_total / dia, 2),
                'cont_pausa_y_extra': cont_pausa_y_extra,
                'porcentaje_pausa_y_extra': round(cont_pausa_y_extra / dia * 100, 2),
                'cont_sin_pausa_ni_extra': cont_sin_pausa_ni_extra,
                'max_tiempo': round(max_tiempo, 2),
                'min_tiempo': round(min_tiempo, 2),
                # 3 variables adicionales
                'cont_llega_tarde': cont_llega_tarde,
                'porcentaje_llega_tarde': round(cont_llega_tarde / dia * 100, 2),
                'cont_reaccion_demorada': cont_reaccion_demorada,
                'porcentaje_reaccion_demorada': round(cont_reaccion_demorada / dia * 100, 2),
                'acum_tiempo_rutinas': round(acum_tiempo_rutinas, 2),
                'promedio_tiempo_rutinas': round(acum_tiempo_rutinas / dia, 2),
            }
            filas_resultado.append(fila)

    return filas_resultado
