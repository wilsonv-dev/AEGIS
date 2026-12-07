:- encoding(utf8).
% =============================================================
%  AEGIS - Base de conocimiento (versión 4: motivo de consulta)
%  Asistente de orientación inicial en emergencias médicas
%  Proyecto académico. No diagnostica ni reemplaza al 123.
%
%  Flujo:
%   1. Preguntas de alarma para todos (respira, sangra...).
%   2. Motivo de consulta: la persona elige a qué viene.
%   3. Solo las preguntas de ese motivo.
% =============================================================

:- dynamic respuesta/2.
:- discontiguous detectar_respuesta/5.

% -------------------------------------------------------------
% 1. HECHOS: preguntas
%    pregunta(Id, Texto). El orden del archivo = orden en que se
%    preguntan. Respuestas por defecto: si, no, no_se.
% -------------------------------------------------------------

% --- A. Alarma (para todos)
pregunta(responde,            '¿La persona responde cuando le hablas?').
pregunta(respira_normal,      '¿Respira normalmente?').

% --- B. Motivo de consulta (va antes de las demás alarmas, para
%     que solo salgan las que tienen sentido para ese motivo)
pregunta(motivo,              '¿Cuál es el motivo principal de la consulta?').

% --- B2. Alarmas según el motivo
pregunta(dificultad_grave,    '¿Le cuesta mucho respirar o no puede decir una frase completa?').
pregunta(sangrado_abundante,  '¿Tiene un sangrado abundante que no para al presionar?').

% --- C. Dificultad para respirar
pregunta(labios_morados,      '¿Tiene los labios o la cara de color morado o azul?').
pregunta(resp_alergia,        '¿Empezó de repente después de comer algo, tomar un medicamento o una picadura?').
pregunta(resp_asma,           '¿Tiene asma o EPOC y su inhalador no le ayuda?').
pregunta(resp_fiebre_tos,     '¿Tiene fiebre o tos con flema?').

% --- D. Dolor en el pecho
pregunta(dolor_irradiado,     '¿El dolor se va hacia el brazo, la espalda o la mandíbula?').
pregunta(sudor_frio,          '¿Tiene sudor frío o náuseas?').

% --- E. Dolor de cabeza
pregunta(cabeza_subito,       '¿Empezó de golpe y es el peor dolor de su vida?').
pregunta(cabeza_neuro,        '¿Tiene visión borrosa, un lado del cuerpo débil o le cuesta hablar?').
pregunta(cabeza_fiebre_cuello, '¿Tiene fiebre con el cuello rígido?').
pregunta(cabeza_golpe,        '¿Empezó después de un golpe en la cabeza?').
pregunta(cabeza_vomito,       '¿Ha vomitado o está muy somnoliento desde el golpe?').

% --- F. Desmayo, convulsión o debilidad
pregunta(cara_caida,          '¿Tiene un lado de la cara caído?').
pregunta(brazo_debil,         '¿Tiene un brazo o una pierna débil o sin fuerza?').
pregunta(dificultad_hablar,   '¿Le cuesta hablar o habla enredado de repente?').
pregunta(confusion_subita,    '¿Está confundido o desorientado de repente?').
pregunta(convulsion,          '¿Tiene o tuvo una convulsión?').
pregunta(convulsion_mas_5min, '¿La convulsión dura o duró más de 5 minutos?').
pregunta(desmayo,             '¿Se desmayó y ya se recuperó?').
pregunta(diabetico,           '¿La persona es diabética?').
pregunta(diabetico_confuso,   '¿Está sudoroso, tembloroso o actúa raro?').

% --- G. Herida, golpe o caída
pregunta(golpe_cabeza,        '¿Se golpeó la cabeza?').
pregunta(golpe_perdio_conciencia, '¿Perdió el conocimiento después del golpe?').
pregunta(golpe_vomito,        '¿Ha vomitado o está muy somnoliento después del golpe?').
pregunta(caida_altura,        '¿Cayó desde más alto que su estatura o tuvo un accidente fuerte?').
pregunta(posible_fractura,    '¿Tiene una parte del cuerpo deformada o no la puede mover por el dolor?').
pregunta(fractura_expuesta,   '¿Se ve el hueso por fuera de la piel?').
pregunta(herida_profunda,     '¿La herida es profunda o está muy abierta?').
pregunta(herida_sucia,        '¿Fue con un objeto oxidado o sucio, o por una mordida?').

% --- H. Quemadura
pregunta(quemadura_grande,    '¿La quemadura es más grande que la palma de su mano?').
pregunta(quemadura_zona,      '¿Está en la cara, el cuello, las manos o los genitales?').
pregunta(quemadura_electrica, '¿Fue por electricidad o por un químico?').

% --- I. Fiebre
pregunta(rigidez_cuello,      '¿Tiene el cuello rígido, manchas en la piel o confusión?').
pregunta(fiebre_alta,         '¿La fiebre es de 39 °C o más?').
pregunta(adulto_mayor,        '¿La persona tiene 65 años o más?').
pregunta(bebe,                '¿Es un bebé menor de 3 meses?').
pregunta(fiebre_dias,         '¿Lleva más de 3 días con fiebre?').
pregunta(fiebre_tos,          '¿Tiene tos o le cuesta respirar?').

% --- J. Dolor de estómago, náuseas o vómito
pregunta(abdomen_rigido,      '¿El abdomen está duro como una tabla o el dolor empeora al moverse?').
pregunta(vomito_sangre,       '¿Vomita sangre o tiene heces negras?').
pregunta(vomito_persistente,  '¿Vomita seguido y no puede retener líquidos?').
pregunta(deshidratacion,      '¿Lleva más de 8 horas sin orinar o tiene la boca muy seca?').

% --- K. Alergia, picadura o mordedura
pregunta(hinchazon_garganta,  '¿Tiene hinchada la lengua, los labios o la garganta?').
pregunta(picadura_grave,      '¿Lo mordió una serpiente o lo picó un alacrán?').
pregunta(ronchas,             '¿Tiene ronchas o picazón en el cuerpo?').

% --- L. Intoxicación
pregunta(intoxicacion_grave,  '¿Está muy somnoliento, confundido o con convulsiones?').
pregunta(intox_quimico,       '¿Fue un químico de limpieza, veneno o combustible?').

% --- M. Embarazo
pregunta(embarazo_sangrado,   '¿Tiene sangrado vaginal o dolor fuerte en el abdomen?').
pregunta(embarazo_vision,     '¿Tiene dolor de cabeza fuerte, visión borrosa o hinchazón repentina?').
pregunta(embarazo_contracciones, '¿Tiene contracciones seguidas o se le rompió la fuente?').
pregunta(embarazo_movimientos, '¿El bebé se mueve menos de lo normal?').

% --- N. Otro motivo
pregunta(otro_empeora,        '¿Los síntomas empeoran rápidamente?').

% --- O. Intensidad del dolor (para varios motivos, va al final)
pregunta(dolor_intensidad,    '¿Qué tan fuerte es el dolor?').

% -------------------------------------------------------------
% 2. HECHOS: opciones especiales
%    opcion(Pregunta, Valor, Texto). Si una pregunta no tiene
%    opciones propias, se responde con Sí, No o No sé.
% -------------------------------------------------------------
opcion(motivo, dificultad_respirar, 'Dificultad para respirar').
opcion(motivo, dolor_pecho,         'Dolor en el pecho').
opcion(motivo, dolor_cabeza,        'Dolor de cabeza').
opcion(motivo, neurologico,         'Desmayo, convulsión o debilidad').
opcion(motivo, herida,              'Herida, golpe o caída').
opcion(motivo, quemadura,           'Quemadura').
opcion(motivo, fiebre,              'Fiebre').
opcion(motivo, digestivo,           'Dolor de estómago, náuseas o vómito').
opcion(motivo, alergia,             'Alergia, picadura o mordedura').
opcion(motivo, intoxicacion,        'Intoxicación (tragó algo por error)').
opcion(motivo, embarazo,            'Molestia en el embarazo').
opcion(motivo, otro,                'Otro motivo').

opcion(dolor_intensidad, leve,     'Leve').
opcion(dolor_intensidad, moderado, 'Moderado').
opcion(dolor_intensidad, intenso,  'Muy fuerte').

% -------------------------------------------------------------
% 3. HECHOS: a qué motivo pertenece cada pregunta
%    pertenece(Pregunta, Motivo). Las preguntas sin pertenece/2
%    son para todos (alarma y motivo).
% -------------------------------------------------------------
% La alarma de sangrado solo tiene sentido en estos motivos
pertenece(sangrado_abundante, herida).
pertenece(sangrado_abundante, embarazo).
pertenece(sangrado_abundante, otro).

pertenece(labios_morados,     dificultad_respirar).
pertenece(resp_alergia,       dificultad_respirar).
pertenece(resp_asma,          dificultad_respirar).
pertenece(resp_fiebre_tos,    dificultad_respirar).

pertenece(dolor_irradiado,    dolor_pecho).
pertenece(sudor_frio,         dolor_pecho).

pertenece(cabeza_subito,      dolor_cabeza).
pertenece(cabeza_neuro,       dolor_cabeza).
pertenece(cabeza_fiebre_cuello, dolor_cabeza).
pertenece(cabeza_golpe,       dolor_cabeza).
pertenece(cabeza_vomito,      dolor_cabeza).

pertenece(cara_caida,         neurologico).
pertenece(brazo_debil,        neurologico).
pertenece(dificultad_hablar,  neurologico).
pertenece(confusion_subita,   neurologico).
pertenece(convulsion,         neurologico).
pertenece(convulsion_mas_5min, neurologico).
pertenece(desmayo,            neurologico).
pertenece(diabetico,          neurologico).
pertenece(diabetico_confuso,  neurologico).

pertenece(golpe_cabeza,       herida).
pertenece(golpe_perdio_conciencia, herida).
pertenece(golpe_vomito,       herida).
pertenece(caida_altura,       herida).
pertenece(posible_fractura,   herida).
pertenece(fractura_expuesta,  herida).
pertenece(herida_profunda,    herida).
pertenece(herida_sucia,       herida).

pertenece(quemadura_grande,   quemadura).
pertenece(quemadura_zona,     quemadura).
pertenece(quemadura_electrica, quemadura).

pertenece(rigidez_cuello,     fiebre).
pertenece(fiebre_alta,        fiebre).
pertenece(adulto_mayor,       fiebre).
pertenece(bebe,               fiebre).
pertenece(fiebre_dias,        fiebre).
pertenece(fiebre_tos,         fiebre).

pertenece(abdomen_rigido,     digestivo).
pertenece(vomito_sangre,      digestivo).
pertenece(vomito_persistente, digestivo).
pertenece(deshidratacion,     digestivo).

pertenece(hinchazon_garganta, alergia).
pertenece(picadura_grave,     alergia).
pertenece(ronchas,            alergia).

pertenece(intoxicacion_grave, intoxicacion).
pertenece(intox_quimico,      intoxicacion).

pertenece(embarazo_sangrado,  embarazo).
pertenece(embarazo_vision,    embarazo).
pertenece(embarazo_contracciones, embarazo).
pertenece(embarazo_movimientos, embarazo).

pertenece(otro_empeora,       otro).

pertenece(dolor_intensidad,   dolor_pecho).
pertenece(dolor_intensidad,   dolor_cabeza).
pertenece(dolor_intensidad,   herida).
pertenece(dolor_intensidad,   digestivo).
pertenece(dolor_intensidad,   otro).

% depende(Pregunta, PreguntaPrevia-ValorNecesario)
% Preguntas de seguimiento: solo salen si se cumple la condición.
depende(respira_normal,          responde-no).
depende(cabeza_vomito,           cabeza_golpe-si).
depende(convulsion_mas_5min,     convulsion-si).
depende(diabetico_confuso,       diabetico-si).
depende(golpe_perdio_conciencia, golpe_cabeza-si).
depende(golpe_vomito,            golpe_cabeza-si).
depende(fractura_expuesta,       posible_fractura-si).
depende(adulto_mayor,            fiebre_alta-si).
depende(bebe,                    fiebre_alta-si).

% -------------------------------------------------------------
% 4. HECHOS: nivel y nombre de cada señal
% -------------------------------------------------------------
nivel(paro_respiratorio,             alto).
nivel(dificultad_respiratoria_grave, alto).
nivel(sangrado_grave,                alto).
nivel(cianosis,                      alto).
nivel(anafilaxia,                    alto).
nivel(asma_sin_alivio,               alto).
nivel(infeccion_respiratoria,        medio).
nivel(dificultad_respiratoria,       medio).
nivel(dolor_pecho_alarma,            alto).
nivel(dolor_pecho_simple,            medio).
nivel(cefalea_subita,                alto).
nivel(posible_acv,                   alto).
nivel(fiebre_con_alarma,             alto).
nivel(traumatismo_craneal,           alto).
nivel(golpe_cabeza_leve,             medio).
nivel(cefalea_comun,                 bajo).
nivel(confusion_subita,              alto).
nivel(convulsion_prolongada,         alto).
nivel(convulsion_breve,              medio).
nivel(desmayo_recuperado,            medio).
nivel(descompensacion_diabetica,     alto).
nivel(trauma_fuerte,                 alto).
nivel(fractura_expuesta,             alto).
nivel(posible_fractura,              medio).
nivel(herida_profunda,               medio).
nivel(riesgo_infeccion,              bajo).
nivel(quemadura_grave,               alto).
nivel(quemadura_leve,                bajo).
nivel(fiebre_riesgo_edad,            alto).
nivel(fiebre_alta,                   medio).
nivel(fiebre_prolongada,             medio).
nivel(fiebre_leve,                   bajo).
nivel(abdomen_agudo,                 alto).
nivel(hemorragia_digestiva,          alto).
nivel(vomito_persistente,            medio).
nivel(deshidratacion,                medio).
nivel(picadura_peligrosa,            alto).
nivel(alergia_leve,                  bajo).
nivel(intoxicacion_grave,            alto).
nivel(intoxicacion_quimica,          alto).
nivel(intoxicacion,                  medio).
nivel(embarazo_alarma,               alto).
nivel(embarazo_movimientos,          medio).
nivel(sintomas_empeoran,             medio).
nivel(dolor_intenso,                 medio).

nombre(paro_respiratorio,             'Posible paro respiratorio').
nombre(dificultad_respiratoria_grave, 'Dificultad respiratoria grave').
nombre(sangrado_grave,                'Sangrado abundante').
nombre(cianosis,                      'Coloración morada (falta de oxígeno)').
nombre(anafilaxia,                    'Posible reacción alérgica grave').
nombre(asma_sin_alivio,               'Crisis de asma sin alivio').
nombre(infeccion_respiratoria,        'Posible infección respiratoria').
nombre(dificultad_respiratoria,       'Dificultad para respirar').
nombre(dolor_pecho_alarma,            'Dolor de pecho con señales de alarma').
nombre(dolor_pecho_simple,            'Dolor de pecho').
nombre(cefalea_subita,                'Dolor de cabeza súbito e intenso').
nombre(posible_acv,                   'Posible ACV (derrame cerebral)').
nombre(fiebre_con_alarma,             'Fiebre con señales de alarma').
nombre(traumatismo_craneal,           'Golpe en la cabeza con señales de alarma').
nombre(golpe_cabeza_leve,             'Golpe en la cabeza').
nombre(cefalea_comun,                 'Dolor de cabeza sin señales de alarma').
nombre(confusion_subita,              'Confusión repentina').
nombre(convulsion_prolongada,         'Convulsión prolongada').
nombre(convulsion_breve,              'Convulsión breve').
nombre(desmayo_recuperado,            'Desmayo reciente').
nombre(descompensacion_diabetica,     'Posible descompensación por diabetes').
nombre(trauma_fuerte,                 'Caída de altura o accidente fuerte').
nombre(fractura_expuesta,             'Posible fractura expuesta').
nombre(posible_fractura,              'Posible fractura').
nombre(herida_profunda,               'Herida profunda').
nombre(riesgo_infeccion,              'Herida con riesgo de infección').
nombre(quemadura_grave,               'Quemadura grave').
nombre(quemadura_leve,                'Quemadura pequeña').
nombre(fiebre_riesgo_edad,            'Fiebre alta en persona de alto riesgo por edad').
nombre(fiebre_alta,                   'Fiebre alta').
nombre(fiebre_prolongada,             'Fiebre de varios días').
nombre(fiebre_leve,                   'Fiebre sin señales de alarma').
nombre(abdomen_agudo,                 'Dolor abdominal con señales de alarma').
nombre(hemorragia_digestiva,          'Posible sangrado digestivo').
nombre(vomito_persistente,            'Vómito persistente').
nombre(deshidratacion,                'Posible deshidratación').
nombre(picadura_peligrosa,            'Mordedura o picadura peligrosa').
nombre(alergia_leve,                  'Reacción alérgica leve').
nombre(intoxicacion_grave,            'Intoxicación con señales de alarma').
nombre(intoxicacion_quimica,          'Intoxicación por químico o veneno').
nombre(intoxicacion,                  'Posible intoxicación').
nombre(embarazo_alarma,               'Embarazo con señales de alarma').
nombre(embarazo_movimientos,          'Bebé con menos movimientos').
nombre(sintomas_empeoran,             'Síntomas que empeoran rápido').
nombre(dolor_intenso,                 'Dolor muy fuerte').

% Recomendación según el riesgo (sin maniobras ni medicamentos)
recomendacion(alto,  'Llama al 123 ahora. Activa el altavoz, sigue las instrucciones del operador y no dejes sola a la persona.').
recomendacion(medio, 'Llama al 123 o ve a urgencias pronto. Vigila a la persona y vuelve a llamar si aparecen nuevas señales.').
recomendacion(bajo,  'No se detectan señales de peligro. Puede pedir una cita médica. Si algo cambia o tienes dudas, llama al 123.').

% =============================================================
% 5. REGLAS DE DETECCIÓN DE SEÑALES
% =============================================================
% "no_se" en una pregunta importante se trata como peligro:
% por eso varias reglas usan  R \== no  o  R \== si.

% --- Alarma (para todos)
% R1. No responde y no respira normal (o no se sabe)
señal(paro_respiratorio) :-
    respuesta(responde, no),
    respuesta(respira_normal, R), R \== si.

% R2. Le cuesta mucho respirar (o no se sabe)
señal(dificultad_respiratoria_grave) :-
    respuesta(dificultad_grave, R), R \== no.

% R3. Sangrado abundante (o no se sabe)
señal(sangrado_grave) :-
    respuesta(sangrado_abundante, R), R \== no.

% --- Dificultad para respirar
% R4. Labios o cara morados
señal(cianosis) :-
    respuesta(motivo, dificultad_respirar),
    respuesta(labios_morados, si).

% R5. Empezó de repente tras comer, un medicamento o una picadura
señal(anafilaxia) :-
    respuesta(motivo, dificultad_respirar),
    respuesta(resp_alergia, si).

% R6. Asma o EPOC sin alivio con el inhalador
señal(asma_sin_alivio) :-
    respuesta(motivo, dificultad_respirar),
    respuesta(resp_asma, si).

% R7. Fiebre o tos con flema
señal(infeccion_respiratoria) :-
    respuesta(motivo, dificultad_respirar),
    respuesta(resp_fiebre_tos, si).

% R8. Toda dificultad para respirar es, como mínimo, riesgo medio
señal(dificultad_respiratoria) :-
    respuesta(motivo, dificultad_respirar).

% --- Dolor en el pecho
% R9. El dolor se irradia (o no se sabe)
señal(dolor_pecho_alarma) :-
    respuesta(motivo, dolor_pecho),
    respuesta(dolor_irradiado, R), R \== no.

% R10. Sudor frío o náuseas (o no se sabe)
señal(dolor_pecho_alarma) :-
    respuesta(motivo, dolor_pecho),
    respuesta(sudor_frio, R), R \== no.

% R11. Dolor de pecho sin señales de alarma
señal(dolor_pecho_simple) :-
    respuesta(motivo, dolor_pecho),
    respuesta(dolor_irradiado, no),
    respuesta(sudor_frio, no).

% --- Dolor de cabeza
% R12. Dolor súbito, el peor de su vida
señal(cefalea_subita) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(cabeza_subito, si).

% R13. Visión borrosa, debilidad o dificultad para hablar
señal(posible_acv) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(cabeza_neuro, si).

% R14. Fiebre con cuello rígido
señal(fiebre_con_alarma) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(cabeza_fiebre_cuello, si).

% R15. Golpe en la cabeza con vómito o somnolencia (o no se sabe)
señal(traumatismo_craneal) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(cabeza_golpe, si),
    respuesta(cabeza_vomito, R), R \== no.

% R16. Golpe en la cabeza sin señales de alarma
señal(golpe_cabeza_leve) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(cabeza_golpe, si),
    respuesta(cabeza_vomito, no).

% R17. Dolor de cabeza leve o moderado
señal(cefalea_comun) :-
    respuesta(motivo, dolor_cabeza),
    respuesta(dolor_intensidad, I), I \== intenso.

% --- Desmayo, convulsión o debilidad
% R18 - R20. Señales de posible ACV (basta una)
señal(posible_acv) :-
    respuesta(motivo, neurologico),
    respuesta(cara_caida, si).
señal(posible_acv) :-
    respuesta(motivo, neurologico),
    respuesta(brazo_debil, si).
señal(posible_acv) :-
    respuesta(motivo, neurologico),
    respuesta(dificultad_hablar, si).

% R21. Confusión repentina
señal(confusion_subita) :-
    respuesta(motivo, neurologico),
    respuesta(confusion_subita, si).

% R22. Convulsión de más de 5 minutos (o no se sabe)
señal(convulsion_prolongada) :-
    respuesta(motivo, neurologico),
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, R), R \== no.

% R23. Convulsión de menos de 5 minutos
señal(convulsion_breve) :-
    respuesta(motivo, neurologico),
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, no).

% R24. Desmayo, ya recuperado
señal(desmayo_recuperado) :-
    respuesta(motivo, neurologico),
    respuesta(desmayo, si).

% R25. Persona diabética que suda, tiembla o actúa raro (o no se sabe)
señal(descompensacion_diabetica) :-
    respuesta(motivo, neurologico),
    respuesta(diabetico, si),
    respuesta(diabetico_confuso, R), R \== no.

% --- Herida, golpe o caída
% R26. Golpe en la cabeza con pérdida de conocimiento (o no se sabe)
señal(traumatismo_craneal) :-
    respuesta(motivo, herida),
    respuesta(golpe_cabeza, si),
    respuesta(golpe_perdio_conciencia, R), R \== no.

% R27. Golpe en la cabeza con vómito o somnolencia (o no se sabe)
señal(traumatismo_craneal) :-
    respuesta(motivo, herida),
    respuesta(golpe_cabeza, si),
    respuesta(golpe_vomito, R), R \== no.

% R28. Golpe en la cabeza sin señales de alarma
señal(golpe_cabeza_leve) :-
    respuesta(motivo, herida),
    respuesta(golpe_cabeza, si),
    respuesta(golpe_perdio_conciencia, no),
    respuesta(golpe_vomito, no).

% R29. Caída de altura o accidente fuerte
señal(trauma_fuerte) :-
    respuesta(motivo, herida),
    respuesta(caida_altura, si).

% R30. Hueso visible (o no se sabe)
señal(fractura_expuesta) :-
    respuesta(motivo, herida),
    respuesta(posible_fractura, si),
    respuesta(fractura_expuesta, R), R \== no.

% R31. Deformidad o no puede mover, sin hueso visible
señal(posible_fractura) :-
    respuesta(motivo, herida),
    respuesta(posible_fractura, si),
    respuesta(fractura_expuesta, no).

% R32. Herida profunda o muy abierta
señal(herida_profunda) :-
    respuesta(motivo, herida),
    respuesta(herida_profunda, si).

% R33. Herida con objeto sucio o mordida
señal(riesgo_infeccion) :-
    respuesta(motivo, herida),
    respuesta(herida_sucia, si).

% --- Quemadura
% R34 - R36. Quemadura grande, en zona delicada o eléctrica/química
señal(quemadura_grave) :-
    respuesta(motivo, quemadura),
    respuesta(quemadura_grande, R), R \== no.
señal(quemadura_grave) :-
    respuesta(motivo, quemadura),
    respuesta(quemadura_zona, R), R \== no.
señal(quemadura_grave) :-
    respuesta(motivo, quemadura),
    respuesta(quemadura_electrica, R), R \== no.

% R37. Quemadura pequeña, sin nada de lo anterior
señal(quemadura_leve) :-
    respuesta(motivo, quemadura),
    respuesta(quemadura_grande, no),
    respuesta(quemadura_zona, no),
    respuesta(quemadura_electrica, no).

% --- Fiebre
% R38. Cuello rígido, manchas o confusión (o no se sabe)
señal(fiebre_con_alarma) :-
    respuesta(motivo, fiebre),
    respuesta(rigidez_cuello, R), R \== no.

% R39. Fiebre alta en adulto mayor
señal(fiebre_riesgo_edad) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_alta, si),
    respuesta(adulto_mayor, si).

% R40. Fiebre alta en bebé menor de 3 meses
señal(fiebre_riesgo_edad) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_alta, si),
    respuesta(bebe, si).

% R41. Fiebre de 39 °C o más
señal(fiebre_alta) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_alta, si).

% R42. Fiebre de más de 3 días
señal(fiebre_prolongada) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_dias, si).

% R43b. Fiebre con tos o dificultad para respirar
señal(infeccion_respiratoria) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_tos, si).

% R43. Fiebre por debajo de 39 °C
señal(fiebre_leve) :-
    respuesta(motivo, fiebre),
    respuesta(fiebre_alta, no).

% --- Dolor de estómago, náuseas o vómito
% R44. Abdomen duro o dolor que empeora al moverse
señal(abdomen_agudo) :-
    respuesta(motivo, digestivo),
    respuesta(abdomen_rigido, si).

% R45. Vómito con sangre o heces negras
señal(hemorragia_digestiva) :-
    respuesta(motivo, digestivo),
    respuesta(vomito_sangre, si).

% R46. Vómito persistente
señal(vomito_persistente) :-
    respuesta(motivo, digestivo),
    respuesta(vomito_persistente, si).

% R47. Señales de deshidratación
señal(deshidratacion) :-
    respuesta(motivo, digestivo),
    respuesta(deshidratacion, si).

% --- Alergia, picadura o mordedura
% R48. Lengua, labios o garganta hinchados (o no se sabe)
señal(anafilaxia) :-
    respuesta(motivo, alergia),
    respuesta(hinchazon_garganta, R), R \== no.

% R49. Serpiente o alacrán (o no se sabe)
señal(picadura_peligrosa) :-
    respuesta(motivo, alergia),
    respuesta(picadura_grave, R), R \== no.

% R50. Ronchas o picazón
señal(alergia_leve) :-
    respuesta(motivo, alergia),
    respuesta(ronchas, si).

% --- Intoxicación
% R51. Somnolencia, confusión o convulsiones (o no se sabe)
señal(intoxicacion_grave) :-
    respuesta(motivo, intoxicacion),
    respuesta(intoxicacion_grave, R), R \== no.

% R52. Químico de limpieza, veneno o combustible (o no se sabe)
señal(intoxicacion_quimica) :-
    respuesta(motivo, intoxicacion),
    respuesta(intox_quimico, R), R \== no.

% R53. Toda intoxicación es, como mínimo, riesgo medio
señal(intoxicacion) :-
    respuesta(motivo, intoxicacion).

% --- Embarazo
% R54 - R56. Sangrado, visión borrosa o trabajo de parto
señal(embarazo_alarma) :-
    respuesta(motivo, embarazo),
    respuesta(embarazo_sangrado, si).
señal(embarazo_alarma) :-
    respuesta(motivo, embarazo),
    respuesta(embarazo_vision, si).
señal(embarazo_alarma) :-
    respuesta(motivo, embarazo),
    respuesta(embarazo_contracciones, si).

% R57. El bebé se mueve menos
señal(embarazo_movimientos) :-
    respuesta(motivo, embarazo),
    respuesta(embarazo_movimientos, si).

% --- Otro motivo
% R58. Síntomas que empeoran rápido
señal(sintomas_empeoran) :-
    respuesta(motivo, otro),
    respuesta(otro_empeora, si).

% --- Cualquier motivo con dolor
% R59. Dolor muy fuerte
señal(dolor_intenso) :-
    respuesta(dolor_intensidad, intenso).

% =============================================================
% 6. CLASIFICACIÓN DEL RIESGO (gana el más alto)
% =============================================================

% R60
riesgo(alto) :-
    señal(S), nivel(S, alto).

% R61
riesgo(medio) :-
    \+ riesgo(alto),
    señal(S), nivel(S, medio).

% R62
riesgo(bajo) :-
    \+ riesgo(alto),
    \+ riesgo(medio).

% =============================================================
% 7. SEGURIDAD Y EXPLICACIÓN
% =============================================================

% R63. Se recomienda llamar al 123 si el riesgo es alto o medio
debe_llamar_123 :-
    once(riesgo(R)), R \== bajo.

% R64. Si ya hay riesgo alto, se corta el cuestionario
detener_cuestionario :-
    once(riesgo(alto)).

% R65. Explicación: las respuestas que activaron una señal
explicar(S, Respuestas) :-
    clause(señal(S), Cuerpo),
    call(Cuerpo),
    findall(P-V, objetivo(Cuerpo, respuesta(P, V)), Respuestas).

% =============================================================
% 8. FLUJO DE PREGUNTAS
% =============================================================

% R66. Una pregunta aplica si cumple su dependencia y su motivo
aplica(P) :-
    dependencia_ok(P),
    motivo_ok(P).

% R67 - R68. Dependencia: no tiene, o la pregunta previa se cumple
dependencia_ok(P) :- \+ depende(P, _), !.
dependencia_ok(P) :- depende(P, Q-V), respuesta(Q, V).

% R69 - R70. Motivo: es para todos, o pertenece al motivo elegido
motivo_ok(P) :- \+ pertenece(P, _), !.
motivo_ok(P) :- respuesta(motivo, M), pertenece(P, M), !.

% R71. Siguiente pregunta: la primera que aplica y no se ha respondido
siguiente_pregunta(P, Texto) :-
    \+ detener_cuestionario,
    pregunta(P, Texto),
    \+ respuesta(P, _),
    aplica(P), !.

% R72 - R73. Opciones de una pregunta: las propias, o Sí / No / No sé
opciones(P, L) :-
    findall(V-T, opcion(P, V, T), L), L \== [], !.
opciones(_, [si-'Sí', no-'No', no_se-'No sé']).

% R74. Un valor es válido si está entre las opciones de su pregunta
valor_valido(P, V) :-
    pregunta(P, _),
    opciones(P, L),
    memberchk(V-_, L).

% =============================================================
% 9. UTILIDADES
% =============================================================

% Recorre las metas de un cuerpo de regla (A, B, ...)
objetivo((A, B), G) :- !, ( objetivo(A, G) ; objetivo(B, G) ).
objetivo(G, G).

% Lista de señales activas sin repetir
señales_activas(Lista) :-
    findall(S, señal(S), L0),
    sort(L0, Lista).

% Reinicia la sesión
reiniciar :- retractall(respuesta(_, _)).

% =============================================================
% 10. LENGUAJE NATURAL: entender lo que escribe el usuario
% =============================================================
% El usuario escribe, por ejemplo: "me duele mucho la cabeza".
% Prolog busca frases conocidas y obtiene:
%   - el motivo de consulta (dolor_cabeza)
%   - respuestas que ya dio (dolor_intensidad = intenso)
% Las frases se escriben en español normal (con tildes y ñ):
% antes de buscar, Prolog normaliza el texto y la frase igual
% (minúsculas, sin tildes, ñ -> n), así "Migraña" y "migrana"
% se reconocen las dos.

% --- Prioridad: si el texto menciona varios motivos, gana el
%     primero de esta lista (los más graves van primero).
prioridad_motivos([dificultad_respirar, dolor_pecho, neurologico, herida,
                   quemadura, intoxicacion, alergia, embarazo,
                   dolor_cabeza, digestivo, fiebre]).

% --- frase_motivo(Motivo, Frase)
frase_motivo(dificultad_respirar, "respirar").
frase_motivo(dificultad_respirar, "no respira").
frase_motivo(dificultad_respirar, "no puede respirar").
frase_motivo(dificultad_respirar, "no puedo respirar").
frase_motivo(dificultad_respirar, "cuesta respirar").
frase_motivo(dificultad_respirar, "ahog").
frase_motivo(dificultad_respirar, "falta el aire").
frase_motivo(dificultad_respirar, "falta de aire").
frase_motivo(dificultad_respirar, "sin aire").
frase_motivo(dificultad_respirar, "asfixi").
frase_motivo(dificultad_respirar, "asma").

frase_motivo(dolor_pecho, "pecho").
frase_motivo(dolor_pecho, "corazón").
frase_motivo(dolor_pecho, "infarto").

frase_motivo(neurologico, "desmay").
frase_motivo(neurologico, "convuls").
frase_motivo(neurologico, "debil").
frase_motivo(neurologico, "mareo").
frase_motivo(neurologico, "marea").
frase_motivo(neurologico, "cara caída").
frase_motivo(neurologico, "boca torcida").
frase_motivo(neurologico, "habla enredado").
frase_motivo(neurologico, "no puede hablar").
frase_motivo(neurologico, "confundid").
frase_motivo(neurologico, "desorientad").
frase_motivo(neurologico, "adormecid").

frase_motivo(herida, "corte").
frase_motivo(herida, "corto").
frase_motivo(herida, "herida").
frase_motivo(herida, "golpe").
frase_motivo(herida, "pegué").
frase_motivo(herida, "pegó").
frase_motivo(herida, "caí").
frase_motivo(herida, "cayó").
frase_motivo(herida, "fractur").
frase_motivo(herida, "hueso").
frase_motivo(herida, "torcí").
frase_motivo(herida, "esguince").
frase_motivo(herida, "accidente").
frase_motivo(herida, "choque").
frase_motivo(herida, "atropell").
frase_motivo(herida, "mordió un perro").
frase_motivo(herida, "mordida de perro").

frase_motivo(quemadura, "quem").
frase_motivo(quemadura, "ampolla").

frase_motivo(intoxicacion, "intoxic").
frase_motivo(intoxicacion, "envenen").
frase_motivo(intoxicacion, "veneno").
frase_motivo(intoxicacion, "sobredosis").
frase_motivo(intoxicacion, "tragó").
frase_motivo(intoxicacion, "se tomó").
frase_motivo(intoxicacion, "pastillas").

frase_motivo(alergia, "alergi").
frase_motivo(alergia, "picad").
frase_motivo(alergia, "picó").
frase_motivo(alergia, "abeja").
frase_motivo(alergia, "avispa").
frase_motivo(alergia, "alacrán").
frase_motivo(alergia, "escorpión").
frase_motivo(alergia, "serpiente").
frase_motivo(alergia, "culebra").
frase_motivo(alergia, "roncha").

frase_motivo(embarazo, "embaraz").
frase_motivo(embarazo, "contracci").
frase_motivo(embarazo, "rompió la fuente").

frase_motivo(dolor_cabeza, "cabeza").
frase_motivo(dolor_cabeza, "migraña").
frase_motivo(dolor_cabeza, "jaqueca").

frase_motivo(digestivo, "estómago").
frase_motivo(digestivo, "barriga").
frase_motivo(digestivo, "abdomen").
frase_motivo(digestivo, "panza").
frase_motivo(digestivo, "vómit").
frase_motivo(digestivo, "náusea").
frase_motivo(digestivo, "diarrea").

frase_motivo(fiebre, "fiebre").
frase_motivo(fiebre, "calentura").
frase_motivo(fiebre, "escalofrío").

% --- frase_respuesta(Pregunta, Valor, Frase)
%     Frases que ya responden una pregunta.
frase_respuesta(dificultad_grave, si, "no puedo respirar").
frase_respuesta(dificultad_grave, si, "no puede respirar").
frase_respuesta(dificultad_grave, si, "no respira").
frase_respuesta(dificultad_grave, si, "ahog").
frase_respuesta(sangrado_abundante, si, "sangra mucho").
frase_respuesta(sangrado_abundante, si, "mucha sangre").
frase_respuesta(sangrado_abundante, si, "no para de sangrar").
frase_respuesta(sangrado_abundante, si, "hemorragia").
frase_respuesta(dolor_irradiado, si, "brazo izquierdo").
frase_respuesta(dolor_irradiado, si, "mandíbula").
frase_respuesta(cabeza_subito, si, "peor dolor").
frase_respuesta(cabeza_golpe, si, "golpe en la cabeza").
frase_respuesta(cabeza_golpe, si, "golpeé la cabeza").
frase_respuesta(cabeza_golpe, si, "golpeó la cabeza").
frase_respuesta(cabeza_golpe, si, "pegué en la cabeza").
frase_respuesta(cabeza_golpe, si, "pegó en la cabeza").
frase_respuesta(golpe_cabeza, si, "golpe en la cabeza").
frase_respuesta(golpe_cabeza, si, "golpeé la cabeza").
frase_respuesta(golpe_cabeza, si, "golpeó la cabeza").
frase_respuesta(golpe_cabeza, si, "pegué en la cabeza").
frase_respuesta(golpe_cabeza, si, "pegó en la cabeza").
frase_respuesta(cara_caida, si, "cara caída").
frase_respuesta(cara_caida, si, "boca torcida").
frase_respuesta(dificultad_hablar, si, "habla enredado").
frase_respuesta(dificultad_hablar, si, "no puede hablar").
frase_respuesta(confusion_subita, si, "confundid").
frase_respuesta(confusion_subita, si, "desorientad").
frase_respuesta(convulsion, si, "convuls").
frase_respuesta(desmayo, si, "desmay").
frase_respuesta(diabetico, si, "diabet").
frase_respuesta(caida_altura, si, "escalera").
frase_respuesta(caida_altura, si, "techo").
frase_respuesta(caida_altura, si, "accidente").
frase_respuesta(caida_altura, si, "choque").
frase_respuesta(caida_altura, si, "atropell").
frase_respuesta(posible_fractura, si, "fractur").
frase_respuesta(posible_fractura, si, "hueso roto").
frase_respuesta(posible_fractura, si, "quebr").
frase_respuesta(fractura_expuesta, si, "se ve el hueso").
frase_respuesta(herida_profunda, si, "profund").
frase_respuesta(herida_sucia, si, "oxidad").
frase_respuesta(herida_sucia, si, "mordió un perro").
frase_respuesta(herida_sucia, si, "mordida de perro").
frase_respuesta(quemadura_electrica, si, "eléctric").
frase_respuesta(quemadura_electrica, si, "corriente").
frase_respuesta(fiebre_alta, si, "fiebre alta").
frase_respuesta(fiebre_alta, si, "mucha fiebre").
frase_respuesta(rigidez_cuello, si, "cuello rígido").
frase_respuesta(fiebre_tos, si, "tos").
frase_respuesta(resp_fiebre_tos, si, "tos").
frase_respuesta(resp_fiebre_tos, si, "flema").
frase_respuesta(vomito_sangre, si, "vomita sangre").
frase_respuesta(vomito_sangre, si, "vomitó sangre").
frase_respuesta(vomito_sangre, si, "vomitando sangre").
frase_respuesta(vomito_persistente, si, "no para de vomitar").
frase_respuesta(hinchazon_garganta, si, "garganta hinchada").
frase_respuesta(hinchazon_garganta, si, "lengua hinchada").
frase_respuesta(hinchazon_garganta, si, "labios hinchados").
frase_respuesta(picadura_grave, si, "serpiente").
frase_respuesta(picadura_grave, si, "culebra").
frase_respuesta(picadura_grave, si, "alacrán").
frase_respuesta(picadura_grave, si, "escorpión").
frase_respuesta(ronchas, si, "roncha").
frase_respuesta(intox_quimico, si, "cloro").
frase_respuesta(intox_quimico, si, "límpido").
frase_respuesta(intox_quimico, si, "veneno").
frase_respuesta(intox_quimico, si, "gasolina").
frase_respuesta(intox_quimico, si, "químico").
frase_respuesta(embarazo_sangrado, si, "sangrado vaginal").
frase_respuesta(embarazo_contracciones, si, "contracci").
frase_respuesta(embarazo_contracciones, si, "rompió la fuente").
frase_respuesta(dolor_intensidad, intenso, "muy fuerte").
frase_respuesta(dolor_intensidad, intenso, "mucho dolor").
frase_respuesta(dolor_intensidad, intenso, "duele mucho").
frase_respuesta(dolor_intensidad, intenso, "insoportable").
frase_respuesta(dolor_intensidad, leve, "un poco").
frase_respuesta(dolor_intensidad, leve, "leve").

% --- Normalizar: minúsculas y sin tildes
normalizar(Texto, Norm) :-
    string_lower(Texto, Min),
    string_chars(Min, Cs),
    maplist(sin_tilde, Cs, Cs2),
    string_chars(Norm, Cs2).

sin_tilde('á', a) :- !.
sin_tilde('é', e) :- !.
sin_tilde('í', i) :- !.
sin_tilde('ó', o) :- !.
sin_tilde('ú', u) :- !.
sin_tilde('ü', u) :- !.
sin_tilde('ñ', n) :- !.
sin_tilde(C, C).

% --- Partir el texto en cláusulas ("me duele la cabeza, pero no
%     tengo fiebre" -> ["me duele la cabeza", "no tengo fiebre"])
clausulas(Texto, Clausulas) :-
    reemplazar(Texto, " pero ", ",", T1),
    reemplazar(T1, " y ", ",", T2),
    split_string(T2, ",.;", " ", Clausulas).

reemplazar(Texto, Viejo, Nuevo, Resultado) :-
    atomic_list_concat(Partes, Viejo, Texto),
    atomic_list_concat(Partes, Nuevo, Atomo),
    atom_string(Atomo, Resultado).

% --- Una frase aparece en el texto si está en alguna cláusula
%     y no tiene un "no", "sin" o "nunca" antes en esa cláusula.
menciona(Texto, Frase) :-
    normalizar(Frase, F),
    clausulas(Texto, Cs),
    member(C, Cs),
    sub_string(C, Antes, _, _, F),
    inicio_de_palabra(C, Antes),
    \+ negado(C, Antes), !.

% La frase debe empezar una palabra ("tos" sí, "tostada" no la
% confunde por dentro de otra palabra como "gustos")
inicio_de_palabra(_, 0) :- !.
inicio_de_palabra(C, Antes) :-
    B is Antes - 1,
    sub_string(C, B, 1, _, " ").

negado(Clausula, Antes) :-
    sub_string(Clausula, 0, Antes, _, Previo),
    member(Neg, ["no ", "sin ", "nunca "]),
    sub_string(Previo, B, _, _, Neg),
    ( B =:= 0 ; B1 is B - 1, sub_string(Previo, B1, 1, _, " ") ).

% --- Motivo detectado: el primero de la prioridad que aparezca
detectar_motivo(Texto, Motivo) :-
    prioridad_motivos(Lista),
    member(Motivo, Lista),
    frase_motivo(Motivo, F),
    menciona(Texto, F), !.

% --- Respuestas detectadas: solo las que sirven para el motivo
detectar_respuesta(Texto, Motivo, P, V, F) :-
    frase_respuesta(P, V, F),
    menciona(Texto, F),
    ( pertenece(P, _) -> pertenece(P, Motivo) ; true ).

% --- ¿Quién escribe? Si habla en primera persona ("tengo fiebre",
%     "me duele") y no menciona a otra persona, es el paciente: está
%     consciente, así que ya responde.
frase_primera_persona("tengo").
frase_primera_persona("estoy").
frase_primera_persona("me duele").
frase_primera_persona("me siento").
frase_primera_persona("me corté").
frase_primera_persona("me quem").
frase_primera_persona("me golpe").
frase_primera_persona("me pegué").
frase_primera_persona("me caí").
frase_primera_persona("me picó").
frase_primera_persona("me mordió").
frase_primera_persona("me falta").
frase_primera_persona("me ahogo").
frase_primera_persona("me tomé").

frase_otra_persona("alguien").
frase_otra_persona("una persona").
frase_otra_persona("mi ").
frase_otra_persona("un señor").
frase_otra_persona("una señora").
frase_otra_persona("un niño").
frase_otra_persona("una niña").
frase_otra_persona("el bebé").
frase_otra_persona("le ").
frase_otra_persona("tiene ").

detectar_respuesta(Texto, _, responde, si, F) :-
    frase_primera_persona(F),
    menciona(Texto, F),
    \+ ( frase_otra_persona(O), menciona(Texto, O) ).

% --- interpretar(Texto, Motivo, Detectados)
%     Motivo = ninguno si no se reconoce ningún motivo.
%     Detectados = lista de d(Pregunta, Valor, Frase), sin repetir.
interpretar(Texto, Motivo, Detectados) :-
    normalizar(Texto, T),
    ( detectar_motivo(T, M) -> Motivo = M ; Motivo = ninguno ),
    findall(P-d(P, V, F), detectar_respuesta(T, Motivo, P, V, F), L0),
    sort(1, @<, L0, L1),
    pairs_values(L1, Detectados).