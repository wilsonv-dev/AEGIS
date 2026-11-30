% =============================================================
%  AEGIS - Base de conocimiento 
%  Asistente de orientacion inicial en emergencias medicas
%  Proyecto academico. No diagnostica ni reemplaza al 123.
%  46 preguntas - 52 reglas
% =============================================================

:- encoding(utf8).
:- dynamic respuesta/2.

% -------------------------------------------------------------
% 1. HECHOS: preguntas del cuestionario
%    pregunta(Id, Texto).  El orden del archivo = orden en que
%    se preguntan. Respuestas posibles: si, no, no_se
% -------------------------------------------------------------

% --- Respiración y conciencia
pregunta(responde,            '¿La persona responde cuando le hablas?').
pregunta(respira_normal,      '¿Respira normalmente?').
pregunta(dificultad_respirar, '¿Tiene dificultad para respirar?').
pregunta(puede_hablar,        '¿Puede decir una frase completa sin ahogarse?').
pregunta(labios_morados,      '¿Tiene los labios o la cara de color morado o azul?').

% --- Corazón
pregunta(dolor_pecho,         '¿Tiene dolor fuerte o presión en el pecho?').
pregunta(dolor_irradiado,     '¿El dolor se va hacia el brazo, la espalda o la mandíbula?').
pregunta(sudor_frio,          '¿Tiene sudor frío o náuseas?').

% --- Cerebro y sistema nervioso
pregunta(cara_caida,          '¿Tiene un lado de la cara caído?').
pregunta(brazo_debil,         '¿Tiene un brazo o una pierna débil o sin fuerza?').
pregunta(dificultad_hablar,   '¿Le cuesta hablar o habla enredado de repente?').
pregunta(confusion_subita,    '¿Está confundido o desorientado de repente?').
pregunta(dolor_cabeza_subito, '¿Tiene un dolor de cabeza súbito, el peor de su vida?').
pregunta(convulsion,          '¿Tiene o tuvo una convulsión?').
pregunta(convulsion_mas_5min, '¿La convulsión dura o duró más de 5 minutos?').

% --- Alergias
pregunta(hinchazon,           '¿Tiene la cara, los labios o la garganta hinchados?').

% --- Heridas y golpes
pregunta(sangrado,            '¿Tiene una herida que sangra?').
pregunta(sangrado_no_para,    '¿El sangrado es abundante o no para al presionar?').
pregunta(golpe_cabeza,        '¿Se golpeó la cabeza?').
pregunta(golpe_perdio_conciencia, '¿Perdió el conocimiento después del golpe?').
pregunta(golpe_vomito,        '¿Ha vomitado o está muy somnoliento después del golpe?').
pregunta(caida_altura,        '¿Cayó desde más alto que su estatura o tuvo un accidente fuerte?').
pregunta(posible_fractura,    '¿Tiene una parte del cuerpo deformada o no la puede mover por el dolor?').
pregunta(fractura_expuesta,   '¿Se ve el hueso por fuera de la piel?').

% --- Quemaduras
pregunta(quemadura,           '¿Tiene una quemadura?').
pregunta(quemadura_grande,    '¿La quemadura es más grande que la palma de su mano?').
pregunta(quemadura_zona,      '¿La quemadura está en la cara, el cuello, las manos o los genitales?').

% --- Intoxicaciones y picaduras
pregunta(intoxicacion,        '¿Tomó o tragó algún medicamento, químico o sustancia por error?').
pregunta(intoxicacion_grave,  '¿Está muy somnoliento, confundido o con dificultad para respirar?').
pregunta(picadura,            '¿Lo mordió o picó un animal?').
pregunta(picadura_grave,      '¿Fue una serpiente o un alacrán?').

% --- Situaciones especiales
pregunta(embarazo,            '¿La persona está embarazada?').
pregunta(embarazo_sangrado,   '¿Tiene sangrado vaginal o dolor fuerte en el abdomen?').
pregunta(embarazo_vision,     '¿Tiene dolor de cabeza fuerte, visión borrosa o hinchazón repentina?').
pregunta(diabetico,           '¿La persona es diabética?').
pregunta(diabetico_confuso,   '¿Está sudoroso, tembloroso o actúa raro?').
pregunta(desmayo,             '¿Se desmayó hace poco y ya se recuperó?').

% --- Fiebre
pregunta(fiebre_alta,         '¿Tiene fiebre muy alta (39 °C o más)?').
pregunta(rigidez_cuello,      '¿Tiene el cuello rígido, manchas en la piel o confusión?').
pregunta(adulto_mayor,        '¿La persona tiene 65 años o más?').
pregunta(bebe,                '¿Es un bebé menor de 3 meses?').

% --- Abdomen y digestión
pregunta(dolor_abdominal,     '¿Tiene dolor fuerte en el abdomen?').
pregunta(abdomen_rigido,      '¿El abdomen está duro como una tabla o el dolor empeora al moverse?').
pregunta(vomito_persistente,  '¿Vomita seguido y no puede retener líquidos?').
pregunta(vomito_sangre,       '¿Vomita sangre o tiene heces negras?').
pregunta(deshidratacion,      '¿Lleva más de 8 horas sin orinar o tiene la boca muy seca?').

% depende(Pregunta, PreguntaPrevia-ValorNecesario)
% Una pregunta de seguimiento solo se hace si se cumple su dependencia.
depende(respira_normal,          responde-no).
depende(puede_hablar,            dificultad_respirar-si).
depende(dolor_irradiado,         dolor_pecho-si).
depende(sudor_frio,              dolor_pecho-si).
depende(convulsion_mas_5min,     convulsion-si).
depende(sangrado_no_para,        sangrado-si).
depende(golpe_perdio_conciencia, golpe_cabeza-si).
depende(golpe_vomito,            golpe_cabeza-si).
depende(fractura_expuesta,       posible_fractura-si).
depende(quemadura_grande,        quemadura-si).
depende(quemadura_zona,          quemadura-si).
depende(intoxicacion_grave,      intoxicacion-si).
depende(picadura_grave,          picadura-si).
depende(embarazo_sangrado,       embarazo-si).
depende(embarazo_vision,         embarazo-si).
depende(diabetico_confuso,       diabetico-si).
depende(rigidez_cuello,          fiebre_alta-si).
depende(adulto_mayor,            fiebre_alta-si).
depende(bebe,                    fiebre_alta-si).
depende(abdomen_rigido,          dolor_abdominal-si).

% -------------------------------------------------------------
% 2. HECHOS: nivel de riesgo de cada señal
% -------------------------------------------------------------
nivel(paro_respiratorio,              alto).
nivel(dificultad_respiratoria_grave,  alto).
nivel(dificultad_respiratoria_moderada, medio).
nivel(cianosis,                       alto).
nivel(dolor_pecho_alarma,             alto).
nivel(dolor_pecho_simple,             medio).
nivel(posible_acv,                    alto).
nivel(confusion_subita,               alto).
nivel(cefalea_subita,                 alto).
nivel(convulsion_prolongada,          alto).
nivel(convulsion_breve,               medio).
nivel(anafilaxia,                     alto).
nivel(alergia_leve,                   medio).
nivel(sangrado_grave,                 alto).
nivel(sangrado_leve,                  medio).
nivel(traumatismo_craneal,            alto).
nivel(golpe_cabeza_leve,              medio).
nivel(trauma_fuerte,                  alto).
nivel(fractura_expuesta,              alto).
nivel(posible_fractura,               medio).
nivel(quemadura_grave,                alto).
nivel(quemadura_leve,                 medio).
nivel(intoxicacion_grave,             alto).
nivel(intoxicacion,                   medio).
nivel(picadura_peligrosa,             alto).
nivel(picadura,                       medio).
nivel(embarazo_alarma,                alto).
nivel(descompensacion_diabetica,      alto).
nivel(desmayo_recuperado,             medio).
nivel(fiebre_con_alarma,              alto).
nivel(fiebre_riesgo_edad,             alto).
nivel(fiebre_alta,                    medio).
nivel(abdomen_agudo,                  alto).
nivel(dolor_abdominal_fuerte,         medio).
nivel(hemorragia_digestiva,           alto).
nivel(vomito_persistente,             medio).
nivel(deshidratacion,                 medio).

% Nombre legible de cada señal (para la interfaz)
nombre(paro_respiratorio,             'Posible paro respiratorio').
nombre(dificultad_respiratoria_grave, 'Dificultad respiratoria grave').
nombre(dificultad_respiratoria_moderada, 'Dificultad respiratoria').
nombre(cianosis,                      'Coloración morada (falta de oxígeno)').
nombre(dolor_pecho_alarma,            'Dolor de pecho con señales de alarma').
nombre(dolor_pecho_simple,            'Dolor de pecho').
nombre(posible_acv,                   'Posible ACV (derrame cerebral)').
nombre(confusion_subita,              'Confusión repentina').
nombre(cefalea_subita,                'Dolor de cabeza súbito e intenso').
nombre(convulsion_prolongada,         'Convulsión prolongada').
nombre(convulsion_breve,              'Convulsión breve').
nombre(anafilaxia,                    'Posible reacción alérgica grave').
nombre(alergia_leve,                  'Reacción alérgica').
nombre(sangrado_grave,                'Sangrado abundante').
nombre(sangrado_leve,                 'Herida con sangrado controlable').
nombre(traumatismo_craneal,           'Golpe en la cabeza con señales de alarma').
nombre(golpe_cabeza_leve,             'Golpe en la cabeza').
nombre(trauma_fuerte,                 'Caída de altura o accidente fuerte').
nombre(fractura_expuesta,             'Posible fractura expuesta').
nombre(posible_fractura,              'Posible fractura').
nombre(quemadura_grave,               'Quemadura grave').
nombre(quemadura_leve,                'Quemadura pequeña').
nombre(intoxicacion_grave,            'Intoxicación con señales de alarma').
nombre(intoxicacion,                  'Posible intoxicación').
nombre(picadura_peligrosa,            'Mordedura o picadura peligrosa').
nombre(picadura,                      'Mordedura o picadura').
nombre(embarazo_alarma,               'Embarazo con señales de alarma').
nombre(descompensacion_diabetica,     'Posible descompensación por diabetes').
nombre(desmayo_recuperado,            'Desmayo reciente').
nombre(fiebre_con_alarma,             'Fiebre con señales de alarma').
nombre(fiebre_riesgo_edad,            'Fiebre en persona de alto riesgo por edad').
nombre(fiebre_alta,                   'Fiebre alta').
nombre(abdomen_agudo,                 'Dolor abdominal con señales de alarma').
nombre(dolor_abdominal_fuerte,        'Dolor abdominal fuerte').
nombre(hemorragia_digestiva,          'Posible sangrado digestivo').
nombre(vomito_persistente,            'Vómito persistente').
nombre(deshidratacion,                'Posible deshidratación').

% Recomendación según el riesgo (sin maniobras ni medicamentos)
recomendacion(alto,  'Llama al 123 ahora. Activa el altavoz, sigue las instrucciones del operador y no dejes sola a la persona.').
recomendacion(medio, 'Llama al 123 o ve a urgencias pronto. Vigila a la persona y vuelve a llamar si aparecen nuevas señales.').
recomendacion(bajo,  'Con tus respuestas no se detectan señales de peligro. Si algo cambia o tienes dudas, llama al 123.').

% =============================================================
% 3. REGLAS (52)
% =============================================================
% "no_se" en una pregunta importante se trata como peligro:
% por eso varias reglas usan  R \== no  o  R \== si.

% --- A. Detección de señales (R1 - R46) ----------------------

% Respiración y conciencia
% R1. No responde y no respira normal (o no se sabe)
señal(paro_respiratorio) :-
    respuesta(responde, no),
    respuesta(respira_normal, R), R \== si.

% R2. Dificultad para respirar y no puede hablar (o no se sabe)
señal(dificultad_respiratoria_grave) :-
    respuesta(dificultad_respirar, si),
    respuesta(puede_hablar, R), R \== si.

% R3. Dificultad para respirar pero sí puede hablar
señal(dificultad_respiratoria_moderada) :-
    respuesta(dificultad_respirar, si),
    respuesta(puede_hablar, si).

% R4. Labios o cara morados
señal(cianosis) :-
    respuesta(labios_morados, si).

% Corazón
% R5. Dolor de pecho que se irradia (o no se sabe)
señal(dolor_pecho_alarma) :-
    respuesta(dolor_pecho, si),
    respuesta(dolor_irradiado, R), R \== no.

% R6. Dolor de pecho con sudor frío o náuseas (o no se sabe)
señal(dolor_pecho_alarma) :-
    respuesta(dolor_pecho, si),
    respuesta(sudor_frio, R), R \== no.

% R7. Dolor de pecho sin señales de alarma
señal(dolor_pecho_simple) :-
    respuesta(dolor_pecho, si),
    respuesta(dolor_irradiado, no),
    respuesta(sudor_frio, no).

% Cerebro y sistema nervioso
% R8 - R10. Señales de posible ACV (basta una)
señal(posible_acv) :- respuesta(cara_caida, si).
señal(posible_acv) :- respuesta(brazo_debil, si).
señal(posible_acv) :- respuesta(dificultad_hablar, si).

% R11. Confusión repentina
señal(confusion_subita) :-
    respuesta(confusion_subita, si).

% R12. Dolor de cabeza súbito, el peor de su vida
señal(cefalea_subita) :-
    respuesta(dolor_cabeza_subito, si).

% R13. Convulsión de más de 5 minutos (o no se sabe)
señal(convulsion_prolongada) :-
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, R), R \== no.

% R14. Convulsión de menos de 5 minutos
señal(convulsion_breve) :-
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, no).

% Alergias
% R15. Hinchazón con dificultad para respirar
señal(anafilaxia) :-
    respuesta(hinchazon, si),
    respuesta(dificultad_respirar, si).

% R16. Hinchazón sin dificultad para respirar
señal(alergia_leve) :-
    respuesta(hinchazon, si),
    respuesta(dificultad_respirar, no).

% Heridas y golpes
% R17. Sangrado abundante o que no para (o no se sabe)
señal(sangrado_grave) :-
    respuesta(sangrado, si),
    respuesta(sangrado_no_para, R), R \== no.

% R18. Sangrado que sí se controla
señal(sangrado_leve) :-
    respuesta(sangrado, si),
    respuesta(sangrado_no_para, no).

% R19. Golpe en la cabeza con pérdida de conocimiento (o no se sabe)
señal(traumatismo_craneal) :-
    respuesta(golpe_cabeza, si),
    respuesta(golpe_perdio_conciencia, R), R \== no.

% R20. Golpe en la cabeza con vómito o somnolencia (o no se sabe)
señal(traumatismo_craneal) :-
    respuesta(golpe_cabeza, si),
    respuesta(golpe_vomito, R), R \== no.

% R21. Golpe en la cabeza sin señales de alarma
señal(golpe_cabeza_leve) :-
    respuesta(golpe_cabeza, si),
    respuesta(golpe_perdio_conciencia, no),
    respuesta(golpe_vomito, no).

% R22. Caída de altura o accidente fuerte
señal(trauma_fuerte) :-
    respuesta(caida_altura, si).

% R23. Hueso visible (o no se sabe)
señal(fractura_expuesta) :-
    respuesta(posible_fractura, si),
    respuesta(fractura_expuesta, R), R \== no.

% R24. Deformidad o no puede mover, sin hueso visible
señal(posible_fractura) :-
    respuesta(posible_fractura, si),
    respuesta(fractura_expuesta, no).

% Quemaduras
% R25. Quemadura grande (o no se sabe)
señal(quemadura_grave) :-
    respuesta(quemadura, si),
    respuesta(quemadura_grande, R), R \== no.

% R26. Quemadura en zona delicada (o no se sabe)
señal(quemadura_grave) :-
    respuesta(quemadura, si),
    respuesta(quemadura_zona, R), R \== no.

% R27. Quemadura pequeña y en zona no delicada
señal(quemadura_leve) :-
    respuesta(quemadura, si),
    respuesta(quemadura_grande, no),
    respuesta(quemadura_zona, no).

% Intoxicaciones y picaduras
% R28. Intoxicación con somnolencia, confusión o falta de aire (o no se sabe)
señal(intoxicacion_grave) :-
    respuesta(intoxicacion, si),
    respuesta(intoxicacion_grave, R), R \== no.

% R29. Intoxicación sin señales de alarma
señal(intoxicacion) :-
    respuesta(intoxicacion, si),
    respuesta(intoxicacion_grave, no).

% R30. Mordedura de serpiente o picadura de alacrán (o no se sabe)
señal(picadura_peligrosa) :-
    respuesta(picadura, si),
    respuesta(picadura_grave, R), R \== no.

% R31. Otra mordedura o picadura
señal(picadura) :-
    respuesta(picadura, si),
    respuesta(picadura_grave, no).

% Situaciones especiales
% R32. Embarazo con sangrado o dolor abdominal fuerte
señal(embarazo_alarma) :-
    respuesta(embarazo, si),
    respuesta(embarazo_sangrado, si).

% R33. Embarazo con dolor de cabeza, visión borrosa o hinchazón
señal(embarazo_alarma) :-
    respuesta(embarazo, si),
    respuesta(embarazo_vision, si).

% R34. Persona diabética que actúa raro, suda o tiembla (o no se sabe)
señal(descompensacion_diabetica) :-
    respuesta(diabetico, si),
    respuesta(diabetico_confuso, R), R \== no.

% R35. Desmayo reciente, ya recuperado
señal(desmayo_recuperado) :-
    respuesta(desmayo, si).

% Fiebre
% R36. Fiebre alta con cuello rígido, manchas o confusión (o no se sabe)
señal(fiebre_con_alarma) :-
    respuesta(fiebre_alta, si),
    respuesta(rigidez_cuello, R), R \== no.

% R37. Fiebre alta en adulto mayor
señal(fiebre_riesgo_edad) :-
    respuesta(fiebre_alta, si),
    respuesta(adulto_mayor, si).

% R38. Fiebre alta en bebé menor de 3 meses
señal(fiebre_riesgo_edad) :-
    respuesta(fiebre_alta, si),
    respuesta(bebe, si).

% R39. Fiebre alta sin señales de alarma
señal(fiebre_alta) :-
    respuesta(fiebre_alta, si),
    respuesta(rigidez_cuello, no).

% Abdomen y digestión
% R40. Dolor abdominal con abdomen duro o que empeora al moverse
señal(abdomen_agudo) :-
    respuesta(dolor_abdominal, si),
    respuesta(abdomen_rigido, si).

% R41. Dolor abdominal fuerte
señal(dolor_abdominal_fuerte) :-
    respuesta(dolor_abdominal, si).

% R42. Vómito con sangre o heces negras
señal(hemorragia_digestiva) :-
    respuesta(vomito_sangre, si).

% R43. Vómito persistente
señal(vomito_persistente) :-
    respuesta(vomito_persistente, si).

% R44. Señales de deshidratación
señal(deshidratacion) :-
    respuesta(deshidratacion, si).

% R45. Golpe en la cabeza con confusión repentina
señal(traumatismo_craneal) :-
    respuesta(golpe_cabeza, si),
    respuesta(confusion_subita, si).

% R46. Desmayo en persona embarazada
señal(embarazo_alarma) :-
    respuesta(embarazo, si),
    respuesta(desmayo, si).

% --- B. Clasificación del riesgo (R47 - R49) -----------------
% Gana el nivel más alto encontrado.

% R47
riesgo(alto) :-
    señal(S), nivel(S, alto).

% R48
riesgo(medio) :-
    \+ riesgo(alto),
    señal(S), nivel(S, medio).

% R49
riesgo(bajo) :-
    \+ riesgo(alto),
    \+ riesgo(medio).

% --- C. Seguridad (R50 - R51) --------------------------------

% R50. Se recomienda llamar al 123 si el riesgo es alto o medio
debe_llamar_123 :-
    once(riesgo(R)), R \== bajo.

% R51. Si ya hay riesgo alto, se corta el cuestionario
detener_cuestionario :-
    once(riesgo(alto)).

% --- D. Explicación (R52) ------------------------------------
% Devuelve las respuestas que activaron una señal.
% Usa clause/2 para leer la propia regla que se cumplió.

% R52
explicar(S, Respuestas) :-
    clause(señal(S), Cuerpo),
    call(Cuerpo),
    findall(P-V, objetivo(Cuerpo, respuesta(P, V)), Respuestas).

% =============================================================
% 4. REGLAS DE APOYO (flujo de preguntas y utilidades)
% =============================================================

% Recorre las metas de un cuerpo de regla (A, B, ...)
objetivo((A, B), G) :- !, ( objetivo(A, G) ; objetivo(B, G) ).
objetivo(G, G).

% Una pregunta aplica si no tiene dependencia o si se cumple
aplica(P) :- \+ depende(P, _).
aplica(P) :- depende(P, Q-V), respuesta(Q, V).

% Siguiente pregunta: la primera que aplica y no se ha respondido
siguiente_pregunta(P, Texto) :-
    \+ detener_cuestionario,
    pregunta(P, Texto),
    \+ respuesta(P, _),
    once(aplica(P)), !.

% Lista de señales activas sin repetir
señales_activas(Lista) :-
    findall(S, señal(S), L0),
    sort(L0, Lista).

% Reinicia la sesión
reiniciar :- retractall(respuesta(_, _)).