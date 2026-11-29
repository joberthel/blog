---
title: Highscreen Handy Organizer
summary: Ein geerbter DOS-5.0-Palmtop bekommt über RS-232, das originale INTERLNK-Protokoll und einen ESP32 endlich dauerhaften SD-Kartenspeicher samt WLAN-Anbindung.
status: aktiv
startedAt: 2026-11-26
---

Der **Highscreen Handy Organizer** ist ein winziger DOS-5.0-Palmtop, ein altes
Erbstück von meinem Opa, das mein Bruder und ich über unseren Onkel bekommen haben.
Auf genau diesem Gerät habe ich damals mit QBasic das Programmieren gelernt; es hat
mich letztlich zu meinem heutigen Beruf als Software Engineer gebracht.

![Der Highscreen Handy Organizer auf meinem Esstisch](../stories/bilder/highscreen-01-handy-organizer.jpg "Der Highscreen Handy Organizer auf meinem Esstisch")

Allerdings hat das Gerät im Alltag einen großen Haken: Fast alles liegt auf einer
flüchtigen **RAM-Disk**, und die **9V-Netzteilbuchse** ist schon immer defekt
(abgebrochener Pin), sodass es ausschließlich über zwei AA-Batterien. Sind die leer, 
ist alles weg. Die beiden Steckplätze für alte Speicherkarten fassen maximal 1 MB. 
Passende Karten sind teuer, schwer zu finden,  oft inkompatibel und am modernen 
PC kaum zu beschreiben.

**Das Projektziel:** Einen **ESP32 mit SD-Kartenslot** über die serielle
Schnittstelle an den Organizer anschließen. Trotz abgespecktem DOS ist das originale
`INTERLNK` auf dem Gerät vorhanden. Die SD-Karte am ESP32 soll darüber einfach als
normales Laufwerk erscheinen. Über das WLAN des ESP32 lassen sich Programme dann
bequem per Browser (Drag & Drop) vom modernen Rechner aus ablegen.
