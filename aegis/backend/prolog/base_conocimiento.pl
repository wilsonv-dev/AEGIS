% =============================================================
%  AEGIS - Base de conocimiento (version 1)
%  Asistente de orientacion inicial en emergencias medicas
%  Proyecto academico. No diagnostica ni reemplaza al 123.
% =============================================================

:- encoding(utf8).
:- dynamic respuesta/2.

% -------------------------------------------------------------
% 1. HECHOS: preguntas del cuestionario
%    pregunta(Id, Texto).  Orden = orden en que se preguntan.
%    Respuestas posibles: si, no, no_se
% -------------------------------------------------------------
pregunta(responde,          '¿La persona responde cuando le hablas?').
pregunta(respira_normal,    '¿Respira normalmente?').
pregunta(dificultad_respirar, '¿Tiene dificultad para respirar?').
pregunta(puede_hablar,      '¿Puede decir una frase completa sin ahogarse?').
pregunta(labios_morados,    '¿Tiene los labios o la cara de color morado o azul?').
pregunta(dolor_pecho,       '¿Tiene dolor fuerte o presión en el pecho?').
pregunta(dolor_irradiado,   '¿El dolor se va hacia el brazo, la espalda o la mandíbula?').
pregunta(sudor_frio,        '¿Tiene sudor frío o náuseas?').
pregunta(cara_caida,        '¿Tiene un lado de la cara caído?').
pregunta(brazo_debil,       '¿Tiene un brazo o una pierna débil o sin fuerza?').
pregunta(dificultad_hablar, '¿Le cuesta hablar o habla enredado de repente?').
pregunta(convulsion,        '¿Tiene o tuvo una convulsión?').
pregunta(convulsion_mas_5min, '¿La convulsión dura o duró más de 5 minutos?').
pregunta(hinchazon,         '¿Tiene la cara, los labios o la garganta hinchados?').

% depende(Pregunta, PreguntaPrevia-ValorNecesario)
% Una pregunta solo se hace si se cumple su dependencia.
depende(respira_normal,      responde-no).
depende(puede_hablar,        dificultad_respirar-si).
depende(dolor_irradiado,     dolor_pecho-si).
depende(sudor_frio,          dolor_pecho-si).
depende(convulsion_mas_5min, convulsion-si).

% -------------------------------------------------------------
% 2. HECHOS: nivel de riesgo de cada senal
% -------------------------------------------------------------
nivel(paro_respiratorio,            alto).
nivel(dificultad_respiratoria_grave, alto).
nivel(dificultad_respiratoria_moderada, medio).
nivel(cianosis,                     alto).
nivel(dolor_pecho_alarma,           alto).
nivel(dolor_pecho_simple,           medio).
nivel(posible_acv,                  alto).
nivel(convulsion_prolongada,        alto).
nivel(convulsion_breve,             medio).
nivel(anafilaxia,                   alto).
nivel(alergia_leve,                 medio).

% Nombre legible de cada senal (para la interfaz)
nombre(paro_respiratorio,             'Posible paro respiratorio').
nombre(dificultad_respiratoria_grave, 'Dificultad respiratoria grave').
nombre(dificultad_respiratoria_moderada, 'Dificultad respiratoria').
nombre(cianosis,                      'Coloración morada (falta de oxígeno)').
nombre(dolor_pecho_alarma,            'Dolor de pecho con señales de alarma').
nombre(dolor_pecho_simple,            'Dolor de pecho').
nombre(posible_acv,                   'Posible ACV (derrame cerebral)').
nombre(convulsion_prolongada,         'Convulsión prolongada').
nombre(convulsion_breve,              'Convulsión breve').
nombre(anafilaxia,                    'Posible reacción alérgica grave').
nombre(alergia_leve,                  'Reacción alérgica').

% Recomendacion segun el riesgo (sin maniobras ni medicamentos)
recomendacion(alto,  'Llama al 123 ahora. Activa el altavoz, sigue las instrucciones del operador y no dejes sola a la persona.').
recomendacion(medio, 'Llama al 123 o ve a urgencias pronto. Vigila a la persona y vuelve a llamar si aparecen nuevas señales.').
recomendacion(bajo,  'Con tus respuestas no se detectan señales de peligro. Si algo cambia o tienes dudas, llama al 123.').

% =============================================================
% 3. REGLAS (20)
% =============================================================

% --- A. Reglas de deteccion de senales (R1 - R14) ------------
% "no_se" en una pregunta importante se trata como peligro:
% por eso varias reglas usan  R \== no  o  R \== si.

% R1. No responde y no respira normal (o no se sabe)
senal(paro_respiratorio) :-
    respuesta(responde, no),
    respuesta(respira_normal, R), R \== si.

% R2. Dificultad para respirar y no puede hablar (o no se sabe)
senal(dificultad_respiratoria_grave) :-
    respuesta(dificultad_respirar, si),
    respuesta(puede_hablar, R), R \== si.

% R3. Dificultad para respirar pero si puede hablar
senal(dificultad_respiratoria_moderada) :-
    respuesta(dificultad_respirar, si),
    respuesta(puede_hablar, si).

% R4. Labios o cara morados
senal(cianosis) :-
    respuesta(labios_morados, si).

% R5. Dolor de pecho que se irradia (o no se sabe)
senal(dolor_pecho_alarma) :-
    respuesta(dolor_pecho, si),
    respuesta(dolor_irradiado, R), R \== no.

% R6. Dolor de pecho con sudor frio o nauseas (o no se sabe)
senal(dolor_pecho_alarma) :-
    respuesta(dolor_pecho, si),
    respuesta(sudor_frio, R), R \== no.

% R7. Dolor de pecho sin senales de alarma
senal(dolor_pecho_simple) :-
    respuesta(dolor_pecho, si),
    respuesta(dolor_irradiado, no),
    respuesta(sudor_frio, no).

% R8 - R10. Senales de posible ACV (basta una)
senal(posible_acv) :- respuesta(cara_caida, si).
senal(posible_acv) :- respuesta(brazo_debil, si).
senal(posible_acv) :- respuesta(dificultad_hablar, si).

% R11. Convulsion de mas de 5 minutos (o no se sabe)
senal(convulsion_prolongada) :-
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, R), R \== no.

% R12. Convulsion de menos de 5 minutos
senal(convulsion_breve) :-
    respuesta(convulsion, si),
    respuesta(convulsion_mas_5min, no).

% R13. Hinchazon con dificultad para respirar
senal(anafilaxia) :-
    respuesta(hinchazon, si),
    respuesta(dificultad_respirar, si).

% R14. Hinchazon sin dificultad para respirar
senal(alergia_leve) :-
    respuesta(hinchazon, si),
    respuesta(dificultad_respirar, no).

% --- B. Reglas de clasificacion del riesgo (R15 - R17) -------
% Gana el nivel mas alto encontrado.

% R15
riesgo(alto) :-
    senal(S), nivel(S, alto).

% R16
riesgo(medio) :-
    \+ riesgo(alto),
    senal(S), nivel(S, medio).

% R17
riesgo(bajo) :-
    \+ riesgo(alto),
    \+ riesgo(medio).

% --- C. Reglas de seguridad (R18 - R19) ----------------------

% R18. Se recomienda llamar al 123 si el riesgo es alto o medio
debe_llamar_123 :-
    once(riesgo(R)), R \== bajo.

% R19. Si ya hay riesgo alto, se corta el cuestionario
detener_cuestionario :-
    once(riesgo(alto)).

% --- D. Regla de explicacion (R20) ---------------------------
% Devuelve las respuestas que activaron una senal.
% Usa clause/2 para leer la propia regla que se cumplio.

% R20
explicar(S, Respuestas) :-
    clause(senal(S), Cuerpo),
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

% Lista de senales activas sin repetir
senales_activas(Lista) :-
    findall(S, senal(S), L0),
    sort(L0, Lista).

% Reinicia la sesion
reiniciar :- retractall(respuesta(_, _)).
