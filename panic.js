/* HBTECH - Leitor de Panic Full. Tudo é lido neste aparelho: nenhum arquivo é enviado. */
(function(){
/* peças: nome, primeiros testes, aula do Estudo técnico */
var P={
dock:["Conector de carga","🔌",["Reencaixe o flex e olhe o conector no microscópio.","Teste com flex bom **de boa qualidade**: paralelo barato vem sem barômetro ou microfone.","Do 15 em diante, confira se o **barômetro** está encaixado no flex.","Peça boa e continua: meça o conector em diodo."],"pcarga"],
front:["Flex frontal (proximidade, luz e auricular)","🤳",["Solte o flex frontal e veja se o código muda.","Procure umidade e rasgo na dobra.","Trocar o flex pode tirar True Tone e brilho automático. No 12 em diante, transfira os sensores originais."],"pface"],
bat:["Bateria e a linha de dados dela","🔋",["Teste com bateria boa.","Olhe o conector: pino torto, oxidação, trilha.","Bateria boa e continua: meça os pinos de dados em diodo."],"pdreno"],
coil:["Bobina sem fio / tampa traseira","🧲",["A tampa foi trocada? Tampa paralela pode vir sem o sensor.","Reencaixe o flex da bobina.","Teste com bobina ou tampa boa do mesmo modelo."],"ucodigo"],
pwr:["Flex do Power, volume ou flash","🔘",["Teste com o flex bom. Ele leva o microfone traseiro.","Em alguns modelos o microfone fica no flex do flash.","Procure rasgo perto da câmera."],"psom"],
gyro:["Giroscópio ou ligação entre as placas","🧭",["Pergunte se caiu.","O giroscópio fica na placa, e não em flex: não adianta trocar peça externa.","Em placa dupla, meça a moldura."],"dupla"],
layer:["Ligação entre as placas (moldura)","🥪",["Pergunte se caiu ou torceu.","Aperte a placa com cuidado e veja se muda.","Prove a linha aberta em diodo antes de separar."],"dupla"],
nand:["NAND (armazenamento)","💾",["**Salve os dados já**, enquanto liga.","Tente Atualizar, sem Restaurar.","Meça as alimentações da NAND.","Repetiu após restaurar: solda ou troca da NAND."],"pmaca"],
cpu:["CPU, memória RAM ou solda delas","🧠",["Atualize o iOS e repita com periféricos soltos.","Meça as alimentações da CPU.","Teve queda ou calor forte? Pense em solda trincada."],"sec"],
vcpu:["Energia da CPU (PMIC, bobinas)","⚡",["Meça as bobinas em volta do PMIC em diodo e compare.","Veja o consumo na fonte no momento em que reinicia.","Procure calor com a térmica."],"sec"],
sep:["SEP / EEPROM lógica","🔐",["Não troque CPU, NAND nem EEPROM: são casadas.","Meça a alimentação e as linhas dela.","Placa já mexida: confira solda e jumper."],"cis"],
wifi:["Wi-Fi / Bluetooth","📶",["Veja se o botão de Wi-Fi fica cinza.","Desligue Wi-Fi e Bluetooth e veja se para de reiniciar.","Meça alimentação do CI. Em placa dupla, veja a moldura."],"psinal"],
bb:["Baseband (sinal)","📡",["Veja IMEI e firmware do modem em Sobre.","Teste sem o chip.","Em placa dupla, veja a moldura."],"psinal"],
aud:["CI de áudio ou amplificador","🔊",["Teste gravador, viva-voz e auricular.","Solte conector de carga e auricular e repita.","Meça as linhas do CI de áudio."],"psom"],
tap:["Taptic Engine (vibração)","📳",["Solte o Taptic e veja se para.","Teste com outro bom.","Continua: linha ou CI de áudio."],"pbotao"],
cam:["Câmera traseira","📷",["Solte a câmera traseira e veja se para.","Teste com módulo bom.","Continua: linha da câmera na placa."],"pcam"],
fcam:["Câmera frontal / Face ID","🙂",["Solte o conjunto frontal e veja se para.","Olhe o flex e o conector.","Não troque o conjunto sem avisar: perde o Face ID."],"pface"],
tela:["Tela, touch ou circuito de imagem","📱",["Teste com tela boa e original.","Tela paralela? Volte a antiga e teste.","Meça o conector da tela em diodo."],"ptela"],
chg:["CI de carga ou controlador USB","🔌",["Reinicia só no carregador? Reforça a suspeita.","Teste com conector de carga bom.","Meça VBUS, VDD_MAIN e as linhas do CI."],"ucarga"],
clk:["Cristal (relógio principal)","⏱️",["Olhe o cristal no microscópio: trinca ou solda.","Meça as linhas dele em diodo.","Só no osciloscópio dá para confirmar."],"boot"],
bio:["Botão Home / Touch ID","👆",["Solte o botão e veja se para.","Olhe o flex dele na tela."],"pbotao"],
placa:["Placa lógica","🟩",["Solte os periféricos um a um e repita.","Sensor de temperatura na placa: procure calor, água ou reparo antigo.","Compare em diodo com placa boa."],"ui2c"],
sw:["Sistema (software)","💿",["Atualize o iOS.","Continuou: backup e **Atualizar** pelo computador.","Só então Restaurar, com aviso ao cliente.","Voltou depois de restaurado: trate como placa."],"pmaca"],
i2c:["Linha I²C compartilhada","🕸️",["Solte um flex por vez até parar: auricular, frontal, traseira, carga, Power.","Meça SDA e SCL em diodo e em tensão (perto de 1,8 V).","Baixa com tudo solto: curto na placa."],"ui2c"]};
var C={A:"Alta",M:"Média",B:"Baixa"};
/* modelos */
var M={"9,1":"7","9,3":"7","9,2":"7 Plus","9,4":"7 Plus","10,1":"8","10,4":"8","10,2":"8 Plus","10,5":"8 Plus","10,3":"X","10,6":"X","11,2":"XS","11,4":"XS Max","11,6":"XS Max","11,8":"XR","12,1":"11","12,3":"11 Pro","12,5":"11 Pro Max","12,8":"SE 2","13,1":"12 mini","13,2":"12","13,3":"12 Pro","13,4":"12 Pro Max","14,4":"13 mini","14,5":"13","14,2":"13 Pro","14,3":"13 Pro Max","14,6":"SE 3","14,7":"14","14,8":"14 Plus","15,2":"14 Pro","15,3":"14 Pro Max","15,4":"15","15,5":"15 Plus","16,1":"15 Pro","16,2":"15 Pro Max","17,3":"16","17,4":"16 Plus","17,1":"16 Pro","17,2":"16 Pro Max","17,5":"16e","18,3":"17","18,1":"17 Pro","18,2":"17 Pro Max","18,4":"Air","18,5":"17e","19,2":"18 Pro","19,3":"18 Pro Max","19,7":"18 Pro Max","19,4":"Duo","8,1":"6s","8,2":"6s Plus","8,4":"SE","7,2":"6","7,1":"6 Plus","6,1":"5s","6,2":"5s"};
/* nome interno da placa, para quando o texto vem sem o campo product */
var T={d16:"13 mini",d17:"13",d63:"13 Pro",d64:"13 Pro Max",d27:"14",d28:"14 Plus",d73:"14 Pro",d74:"14 Pro Max",d37:"15",d38:"15 Plus",d83:"15 Pro",d84:"15 Pro Max",d47:"16",d48:"16 Plus",d93:"16 Pro",d94:"16 Pro Max"};
var F={"13 mini":"13m","13":"13","13 Pro":"13","13 Pro Max":"13","14":"14","14 Plus":"14","14 Pro":"14p","14 Pro Max":"14p","15":"15","15 Plus":"15","15 Pro":"15p","15 Pro Max":"15p","16":"16","16 Plus":"16","16e":"16e","16 Pro":"16p","16 Pro Max":"16p","17 Pro":"17p","17 Pro Max":"17p","Air":"air","18 Pro":"18p","18 Pro Max":"18p","SE 3":"se3"};
var FN={"13m":"13 mini","13":"13, 13 Pro e Pro Max","14":"14 e 14 Plus","14p":"14 Pro e Pro Max","15":"15 e 15 Plus","15p":"15 Pro e Pro Max","16":"16 e 16 Plus","16e":"16e","16p":"16 Pro e Pro Max","17p":"17 Pro e Pro Max",air:"iPhone Air","18p":"18 Pro e Pro Max",se3:"SE 3"};
/* códigos do SMC: [valor, peças, confiança, observação] */
var S13=[[0x800,["dock"],"A"],[0x1000,["front"],"A"],[0x1800,["dock","front"],"A","Os dois ao mesmo tempo."],[0x4000,["bat"],"A"],[0x4800,["bat","dock"],"M","Soma dos dois."],[0x5000,["bat","front"],"M","Soma dos dois."],[0x10000,["front"],"B","Uma fonte só; pode ser erro de digitação de 0x1000."],[0x40000,["bat"],"B","Uma fonte só; pode ser erro de digitação de 0x4000."]];
var S={"13":S13,"13m":S13.concat([[0x400,["gyro"],"A","Fica na placa de baixo."],[0xc00,["gyro","dock"],"B"]]),
"14":[[0x100000,["dock"],"A"],[0x200000,["front"],"A"],[0x400000,["coil"],"A"],[0x300000,["dock","front"],"A","Os dois ao mesmo tempo."],[0x500000,["dock","coil","bat"],"M","As fontes divergem: soma de conector com bobina, ou bateria (iFixit)."],[0x600000,["coil","front"],"A","Os dois ao mesmo tempo."],[0x700000,["dock","coil","front"],"A","Três ao mesmo tempo: confira se algum conector comum ficou solto."],[0x20000,["layer"],"B"],[0x40000000,["bat"],"M","Sensores TB0T e TB0V."]],
"14p":[[0x41,["bat"],"A"],[0x20000,["gyro","layer"],"A"],[0x40000,["dock"],"A"],[0x80000,["front"],"A"],[0x100000,["pwr"],"A"],[0xc0000,["dock","front"],"A","Os dois ao mesmo tempo."],[0x140000,["pwr","dock"],"M","Soma dos dois."],[0x180000,["front","pwr"],"M","Soma dos dois."],[0x1c0000,["dock","pwr","front"],"M","Três ao mesmo tempo."],[0xa0000,["gyro","front"],"B"],[0x1400000,["placa","dock"],"B","Circuito do USB, microfone ou energia."],[0x1800000,["front","placa"],"B"]],
"15":[[0xa1,["bat"],"A"],[0x80000,["dock"],"A","Inclui o barômetro."],[0x100000,["front"],"A"],[0x200000,["coil"],"A"],[0x180000,["dock","front"],"M","Soma dos dois."],[0x280000,["coil","dock"],"M","Soma dos dois."],[0x300000,["front","coil"],"M","Soma dos dois."],[0x380000,["coil","dock","front"],"M","Três ao mesmo tempo."]],
"15p":[[0xa1,["bat"],"A"],[0x300000,["dock"],"A","Neste modelo é código próprio do conector, e não uma soma."],[0x400000,["coil"],"A"],[0x200000,["front"],"M","As fontes divergem."],[0x100000,["dock"],"M"],[0x500000,["dock","coil"],"M","Os dois ao mesmo tempo."],[0x600000,["front","coil"],"A","Os dois ao mesmo tempo."],[0x700000,["dock","coil","front"],"M"],[0x1000000,["placa","dock"],"B","Circuito do USB, microfone ou energia."]],
"16":[[0x80000,["dock"],"M","Inclui o barômetro."],[0x180000,["dock"],"M","Inclui o barômetro."],[0x200000,["coil"],"M"],[0x380000,["dock","coil","layer"],"B","As fontes divergem: soma de peças ou moldura."],[0xa9,["bat"],"B"]],
"16e":[[0x80000,["dock"],"B"],[0x180000,["dock"],"B"],[0x200000,["coil"],"B"],[0xa9,["bat"],"B"]],
"16p":[[0x300000,["dock"],"A","Inclui o barômetro. Não é soma."],[0x100000,["dock"],"B"],[0x200000,["dock"],"B","As fontes divergem."],[0x400000,["coil","layer"],"B"],[0xa9,["bat"],"B"]],
"17p":[[0x600000,["dock"],"A","Inclui o barômetro. No 15 Pro o mesmo número é outra peça."],[0x800000,["coil"],"M"],[0x200000,["dock"],"B"]],
air:[[0x3800000,["dock"],"B"],[0x2000000,["coil"],"B"]],"18p":[[0xa9,["bat"],"B","Sensor TB0T."]],se3:[[0x10000,["pwr"],"B"]]};
/* sensores citados pelo nome */
var N={prs0:[["dock"],"A","Barômetro"],mic1:[["dock"],"A","Microfone de baixo"],mic2:[["pwr"],"A","Microfone traseiro"],mic3:[["front"],"M","Microfone de cima"],mic4:[["dock"],"M","Microfone de baixo, lado direito"],mic5:[["placa"],"B","Microfone extra"],tg0b:[["bat"],"A","Sensor da bateria"],tg0v:[["bat"],"A","Sensor da bateria"],tg1b:[["bat"],"M","Sensor da bateria"],tg0p:[["bat"],"B","Sensor da bateria"],tb0t:[["bat"],"M","Temperatura da bateria"],tb0v:[["bat"],"M","Sensor da bateria"],tp1a:[["placa","bat"],"B","Temperatura na placa"],tp2a:[["placa","bat"],"B","Temperatura na placa"],tp2c:[["placa"],"B","Temperatura na placa"],tp3r:[["placa","tela"],"B","Temperatura na placa"],tp4h:[["placa","tela"],"B","Temperatura na placa"],tpr:[["tela"],"B","Ligação da tela"],tp0:[["tela","bat"],"B","Tela ou bateria"],ts0s:[["placa"],"B","Temperatura"],ts0p:[["placa"],"B","Temperatura"],th0h:[["placa","nand"],"B","Temperatura"],tt0d:[["tela"],"B","Sensor da tela (iPad)"],tt1p:[["tela"],"B","Sensor da tela"],tt2p:[["tela"],"B","Sensor da tela"]};
/* processos que pararam de responder */
var W={thermalmonitord:[["sw","placa"],"B","Sem sensor citado: comece pelo sistema."],springboard:[["sw"],"M"],logd:[["sw"],"M"],wifid:[["sw","wifi"],"M"],backboardd:[["sw","tela"],"B"],configd:[["sw","wifi"],"B"],mediaserverd:[["sw","aud"],"B"],audiomxd:[["sw","aud"],"B"],mediaanalysisd:[["sw"],"B"],windowserver:[["sw","tela"],"B"],apsd:[["sw"],"B"],bluetoothd:[["sw","wifi"],"B"],locationd:[["sw"],"B"],cameracaptured:[["cam","sw"],"B"],powerd:[["sw","bat"],"B"],remoted:[["sw"],"B"],watchdogd:[["sw","nand"],"B"],dfrd:[["sw"],"B"]};
/* mensagens: [regex, título, peças, confiança, genérica?, observação] */
var G=[
[/SMC BSC failure(?![\s\S]*sensor array)/i,"SMC: um sensor não respondeu",["dock","bat","front"],"B",0,"Falta a linha “sensor array”. Copie o arquivo inteiro."],
[/PressureController|Pressure queue blocked/i,"AOP: barômetro",["dock"],"M"],
[/Bosch control channel|K2\s*-\s*Bosch/i,"AOP: canal de som do conector de carga",["dock","aud"],"M",0,"Comum depois de líquido."],
[/no pulse on/i,"AOP: vibração sem resposta",["tap","aud","front"],"M"],
[/pulse pearl|pulse main/i,"AOP: sensor frontal ou Face ID",["fcam"],"B"],
[/N(?:M|IM)I\s+POWER/i,"AOP NMI POWER",["pwr","fcam"],"M"],
[/SCMto:?\s*\d?\s*-?\s*prox|-?prox\s*\(\d\)/i,"AOP: sensor de proximidade",["front"],"M",0,"Comum depois de líquido."],
[/AOP PANIC[\s\S]{0,80}systick\s*watchdog/i,"AOP: watchdog interno",["aud","gyro"],"B"],
[/AOP PANIC[\s\S]{0,60}(moly|eiger)/i,"AOP: sensor sem dados válidos",["dock","placa"],"B"],
[/AOP PANIC[\s\S]{0,60}dart/i,"AOP: erro de acesso (DART)",["tap","placa"],"B"],
[/AOP PANIC[\s\S]{0,60}UBSAN/i,"AOP: erro interno do firmware",["sw","placa"],"B"],
[/AOP[\s_-]*data[\s_:]*abort|AOP PREFETCH ABORT|AOP data: link CMD timeout/i,"AOP: falha de comunicação com a CPU",["cpu","nand"],"B"],
[/RTBuddy\s*\(AOP\)/i,"AOP: gerência de energia",["bat","placa"],"B"],
[/AppleHIDTransport/i,"Touch sem resposta",["tela"],"B"],
[/ANS2?\s+(Recoverable|DATA ABORT|PANIC)|\bANS2\b/i,"Controlador da NAND (ANS2)",["nand","layer","cpu"],"M"],
[/invalid queue element linkage|invaild queue/i,"Fila da NAND corrompida",["nand"],"M"],
[/anc-?_?postnand|h2fmi|AppleNANDConfigAccess/i,"NAND não respondeu",["nand"],"M"],
[/\bnvme\b|IONVMeFamily/i,"NVMe: armazenamento",["nand"],"M"],
[/apcie\s*\[?\(?\s*\d*\s*:?\s*s3e/i,"PCIe da NAND",["nand","cpu"],"M"],
[/e[- ]?memory/i,"Memória interna (5s e 6)",["nand"],"M"],
[/APFS|apfs_vfsop|tx_flush/i,"Sistema de arquivos corrompido",["sw","nand"],"B"],
[/WKDMD/i,"Erro de memória compactada",["nand","cpu"],"B"],
[/memorystatus|jetsam_thread/i,"Falta de memória ou NAND lenta",["sw","nand"],"B"],
[/mbuf watchdog/i,"Rede travada",["nand","dock","sw"],"B"],
[/AppleBCMWLAN|apcie\s*\[?\(?\s*\d*\s*:?\s*wlan|\bwlan\b[\s\S]{0,40}(timeout|error)/i,"Wi-Fi",["wifi"],"M"],
[/apcie\s*\[?\(?\s*\d*\s*:?\s*bt|bluetooth-pcie/i,"Bluetooth",["wifi"],"M"],
[/AppleOLYHAL|mfm-port-enable|port enable failed/i,"Porta de rádio não ligou",["wifi","layer"],"B"],
[/AppleBaseband|baseband-pcie|\bbaseband\b/i,"Baseband",["bb","layer"],"M"],
[/AppleSocHot|SocHot/i,"Superaquecimento da CPU",["vcpu","aud","wifi"],"M",0,"Veja se houve reparo no Wi-Fi ou no áudio. No iPhone 7, áudio é suspeito comum."],
[/PMP\s*(NMI|PANIC)|failed to transition/i,"PMP: energia da CPU",["vcpu","cpu"],"M"],
[/fatal coherency point|CP_com_NORM|CP_COM/i,"Erro de coerência",["vcpu","cpu","nand"],"B"],
[/forcibly halt/i,"CPU não respondeu ao comando de parar",["cpu"],"B",0,"Costuma ser consequência. Veja a mensagem principal."],
[/AMCC\s*(PLANE|cache|error)?/i,"AMCC: memória ou cache",["cpu","front"],"B",0,"Há fontes que apontam o sensor de luz."],
[/L2C|LLC Bus error|\bLLC\b|\bLLO\b/i,"Cache ou barramento",["wifi","aud","bb"],"B"],
[/\bLSU\b/i,"Unidade de memória",["wifi","clk"],"B"],
[/fed err|parity counter|iside-parity/i,"Erro de paridade",["cpu","nand"],"B"],
[/DCS CHANNEL|RDCAL/i,"Memória RAM",["cpu"],"B"],
[/a freed zone element|element modified after free|zone_require|zone bound/i,"Memória corrompida",["sw","cpu"],"B"],
[/PAC failure|PPL panic|ppl_/i,"Proteção de memória",["sw","cpu"],"B"],
[/initproc exited/i,"Processo inicial encerrou",["clk","sw","nand"],"B"],
[/bad tailq/i,"Lista interna corrompida",["clk","cam"],"B"],
[/prev-?\s?next/i,"Lista interna corrompida",["clk"],"B"],
[/undefined kernel instruction|undef_instr/i,"Instrução inválida",["sw","cpu","nand"],"M"],
[/kernel instruction fetch abort|ifetch_abort/i,"Falha ao buscar instrução",["sw","chg","cpu"],"B"],
[/unaligned kernel data/i,"Dado desalinhado",["sw","cpu"],"B"],
[/kernel data abort/i,"Kernel data abort",["chg","vcpu","sw"],"B",0,"Mensagem ampla. Veja as pistas do backtrace."],
[/sleep\s*\/?\s*wake (hang|failure)|sleepwake|wake transition timed out/i,"Travou ao dormir ou acordar",["aud","vcpu","wifi"],"M"],
[/SEP ?ROM/i,"SEP ROM",["sep"],"M",0,"Os dados dela não podem ser recriados."],
[/SEP\s*(PANIC|DATA|monitor)|Memory Protection Module|sks request timeout/i,"SEP: área segura",["sep","cpu","layer"],"B"],
[/dart-disp0|SMMU error/i,"Erro ligado à câmera",["cam"],"M"],
[/dart-apcie/i,"Erro no caminho da NAND",["nand"],"B"],
[/AppleH\d+CamIn|AppleCameraInterface/i,"Interface da câmera",["cam","fcam"],"M"],
[/MIPI\s?DSI|AppleSynopsysMIPI/i,"Ligação da tela ou flex da frente",["tela","fcam"],"M"],
[/DCP (PANIC|SERROR)|IOMFB|AppleM2CLCD|AppleEmbeddedDisplay|apt firmware/i,"Controlador da tela",["tela","sw"],"B"],
[/display-pmu|scl display pmu/i,"Energia da tela",["tela","placa"],"B"],
[/display-eeprom/i,"Memória da tela",["tela"],"B"],
[/roswell/i,"Controlador de imagem ou touch",["tela"],"B"],
[/AGXK?|AGXSecureGart|GPU PANIC|GFX (GPU|DATA)|AGXG/i,"GPU",["sw","cpu","gyro"],"B"],
[/lm3539/i,"Luz de fundo (Plus)",["tela"],"B"],
[/AppleCS42L\d+|CSL AUDIO|iop ringbuffer|H3K5/i,"CI de áudio",["aud"],"M"],
[/enableHalogen|sample rate on DAC/i,"Acessório de áudio",["dock"],"B"],
[/audio-speaker-top/i,"Auricular",["front","aud"],"B"],
[/ad5860/i,"Conector de carga ou vibração",["dock","tap"],"M"],
[/mic-temp-sens/i,"Microfone com sensor",["pwr","dock"],"B"],
[/device[^\n]{0,12}\bals\b/i,"Sensor de luz",["front"],"M"],
[/Apple(TriStar2?|Hydra|Kraken)|Port-Lightning/i,"Controlador USB",["dock","chg"],"M"],
[/AppleTypeC|AppleUSBTypeC|AppleAce3|CD3217|SN2611|USB PANIC|usb-drd/i,"USB-C",["dock","chg"],"M"],
[/Apple ?PPM|smc-charger|smc-orion-charger/i,"Circuito de carga",["chg","bat"],"M",0,"Costuma acontecer no carregador."],
[/AppleSmartBattery/i,"Leitura da bateria",["bat"],"M"],
[/ApplePMGR|AppleARMPMU|AppleDialogPMU/i,"Gerência de energia",["bat","vcpu"],"B"],
[/spmi[\s\S]{0,20}timeout|aop-spmi/i,"Linha SPMI",["aud","vcpu"],"B"],
[/AppleBiometricSensor|\bMesa\b/i,"Touch ID",["bio"],"M"],
[/SMC DATA ABORT/i,"SMC: falha de comunicação",["cpu","layer"],"B"],
[/WDT timeout|\bWDT\b/i,"WDT: algo não respondeu",["dock","bat","front"],"M"],
[/Halt\/?\s*Restart Timed Out|Restart Timed Out/i,"Travou ao desligar",["dock","aud","sw"],"B"],
[/Stacks\s?\+?\s?routined/i,"iPad: bateria ou parafuso",["bat"],"B",0,"Em iPad, confira contato da bateria e parafuso longo."],
[/reset sequence did not finish/i,"Wi-Fi não iniciou",["wifi","cpu"],"B"],
[/cluster push err|change a collection in the registry/i,"Erro de sistema",["sw"],"B"],
[/releasing non exclusive|kext releasing/i,"Trava interna",["vcpu","sw"],"B"],
[/DEP|stop to IDLE on/i,"Transferência com a tela",["tela"],"B",1],
[/physmap-fault|copy_validate/i,"Acesso inválido à memória",["sw","cpu"],"B"],
[/Exclaves?|AppleExclave/i,"Área protegida do iOS",["sw","cpu"],"B"],
[/MTP (PANIC|DATA ABORT)/i,"Coprocessador do touch",["tela"],"B"],
[/SOCD report|socd-/i,"A CPU parou de responder",["sw","vcpu","cpu"],"B",1],
[/firmware fatal/i,"Firmware de um CI travou",["sw","nand"],"B",1],
[/i2c/i,"Linha I²C travada",["i2c"],"M",1],
[/AOP PANIC/i,"AOP: sensores sempre ligados",["front","pwr","fcam"],"B",1],
[/SMC PANIC/i,"SMC: carga, energia ou sensor",["dock","bat","vcpu"],"B",1],
[/nested panic/i,"Erro dentro de outro erro",["cpu","sw"],"B",1],
[/watchdog timeout/i,"Um processo parou de responder",["sw"],"B",1]];
/* componentes de cada linha I2C nos modelos antigos */
var I=[["6","0","U1202, U1501, U1502, U1700"],["6","1","U1580, U1400, U1401, U1601, J2118"],["6","2","J1111, J2019 (câmeras)"],["6s","0","U2000, U4000, U4020"],["6s","1","U3800, U2300, U3700, U4500"],["6s","2","J3100, J4200, U4050"],["7","0","U1801, U3703, U3701, U4001, U2301"],["7","1","U1801, U2101, U4601"],["7","2","U3301, J4503"],["7","3","conector de carga, tela, microfones traseiros"],["8","0","U2700, U5600, U5660, U6110, J6400"],["8","1","J4300, J6400"],["8","2","U3301, J4200, U5000"],["8","3","conector de carga, conector da tela"],["8","4","EEPROM lógica"],["XS","0","U2700, U6110, J6400"],["XS","1","J4300"],["XS","2","U5002"],["XS","3","energia da tela, touch e conector dele"]];
function famI(m){return /^6s/.test(m)?"6s":/^6/.test(m)?"6":/^7/.test(m)?"7":(/^8/.test(m)||m==="X")?"8":/^X[SR]/.test(m)?"XS":""}
function hx(n){return "0x"+n.toString(16)}
/* decodifica um código do SMC: exato, soma de conhecidos ou desconhecido */
function smc(f,v){var t=S[f];if(!t)return null;var e=t.filter(function(r){return r[0]===v})[0];if(e)return {p:e[1],c:e[2],n:e[3]||""};
 var base=t.filter(function(r){return r[1].length===1&&(r[0]&(r[0]-1))===0&&r[2]!=="B"}),r=v,ps=[];base.forEach(function(b){if(r&b[0]){r&=~b[0];if(ps.indexOf(b[1][0])<0)ps.push(b[1][0])}});
 if(ps.length&&!r)return {p:ps,c:"M",n:"Código não catalogado sozinho. Decomposto pela soma dos sensores conhecidos."};
 if(ps.length)return {p:ps,c:"B",n:"Parte do código é conhecida. Sobrou "+hx(r)+", que ainda não está catalogado."};return null}
function limpa(t){t=String(t||"").replace(/\\+n/g,"\n").replace(/\\+\//g,"/").replace(/\\+"/g,'"').replace(/\r/g,"");
 /* texto copiado de foto troca 0 por O */
 return t.replace(/\b[0Oo]x([0-9A-Fa-fOo]+)\b/g,function(m,a){return "0x"+a.replace(/[Oo]/g,"0")})}
function campo(t,k){var m=new RegExp('"'+k+'"\\s*:\\s*(?:"([^"\\n]*)"|([^",\\n}]+))').exec(t);return m?(m[1]||m[2]||"").trim():""}
function ler(bruto){var t=limpa(bruto),r={ach:[],pistas:[],av:[]};if(!t.trim())return null;
 var pr=campo(t,"product")||((/\biP(?:hone|ad)\d+,\d+/.exec(t)||[])[0]||""),mm=/iPhone(\d+,\d+)/.exec(pr);r.prod=pr;r.mod=mm&&M[mm[1]]||"";
 if(!r.mod){var tg=/target\W{0,3}(d\d{2})\b/i.exec(t);if(tg&&T[tg[1].toLowerCase()]){r.mod=T[tg[1].toLowerCase()];r.pt=1}}
 r.ios=(campo(t,"os_version")||campo(t,"build")).replace(/^iPhone OS\s*/,"");r.data=(campo(t,"date")||campo(t,"timestamp")).slice(0,16);
 var bt=campo(t,"bug_type");
 if(/JetsamEvent/i.test(t.slice(0,400))||bt==="298"){r.nao="Este arquivo é um **JetsamEvent**: o iOS fechou apps por falta de memória. Não é o motivo do reinício. Procure um que comece com **panic-full**.";return r}
 var ps=t.search(/panicString|panic\s*\(cpu/i);if(ps<0&&!/panic|missing sensor|sensor array|watchdog timeout/i.test(t)){r.nao=bt&&bt!=="210"?"Este arquivo é outro tipo de relatório (tipo "+bt+"). Procure um que comece com **panic-full**.":"Não achei texto de panic aqui. Copie o arquivo **panic-full** inteiro.";return r}
 var s=ps<0?t:t.slice(ps),fim=s.search(/\n\s*(Debugger message|RTKit:|service:|Panicked task|Kernel slid|Kernel version|OS version|Backtrace)/i),h=(fim>0?s.slice(0,fim):s.slice(0,2500));r.msg=h.replace(/^panicString"?\s*:?\s*"?/i,"").replace(/^panic\s*\(cpu[^)]*\)\s*:?\s*/i,"").replace(/\s+/g," ").trim().slice(0,260);
 function add(x){r.ach.push(x)}
 var ms=/missing sensor\(?s?\)?\s*:\s*([A-Za-z0-9 ,]+)/i.exec(s);
 if(ms){ms[1].split(/[\s,]+/).filter(function(x){return /^(prs|mic|t)[a-z0-9]{1,3}$/i.test(x)}).forEach(function(x){var n=N[x.toLowerCase()];
  if(n){var p=n[0].slice(),ob="";if(/^tg0[bv]$/i.test(x)&&/^11 Pro/.test(r.mod)){p.push("dock");ob="No 11 Pro e Pro Max, o conector de carga também causa."}add({t:"Sensor ausente: "+x,s:n[2],p:p,c:n[1],n:ob})}
  else add({t:"Sensor ausente: "+x,s:"Ainda não catalogado",p:["placa"],c:"B",n:"Solte os periféricos um a um."})})}
 var ar=/(?:^|[^F])\W?sensor array\s*\d*\s*-?\s*\d*\s*is\s*((?:0x[0-9a-fA-F]+|\d+)(?:\s*,\s*(?:0x[0-9a-fA-F]+|\d+))*)/i.exec(s);
 if(ar){var vs=ar[1].split(",").map(function(x){return parseInt(x.trim(),/^0x/i.test(x.trim())?16:10)}).filter(function(v){return v>0}),f=F[r.mod];r.cod=vs.map(hx);
  vs.forEach(function(v){var q=f&&smc(f,v);if(q)add({t:"Código "+hx(v)+" ("+v+")",s:"Sensor do SMC no iPhone "+r.mod,p:q.p,c:q.c,n:q.n});
   else if(!r.mod){r.falta=1;r.vs=vs}else add({t:"Código "+hx(v)+" ("+v+")",s:"Não catalogado para o iPhone "+r.mod,p:["dock","front","coil"],c:"B",n:"Solte uma peça por vez e veja quando o código muda."})})}
 if(!r.ach.length&&!r.falta){var wd=/no (?:successful )?checkins from\s+(?:com\.apple\.)?([A-Za-z0-9_]+)/i.exec(s);
  if(wd){var w=W[wd[1].toLowerCase()];add({t:"Parou de responder: "+wd[1],s:"Processo do iOS",p:w?w[0]:["sw"],c:w?w[1]:"B",n:w&&w[2]||""})}}
 if(!r.ach.length&&!r.falta){var g=G.filter(function(x){return x[0].test(h)}),e=g.filter(function(x){return !x[4]});(e.length?e:g).slice(0,3).forEach(function(x){add({t:x[1],s:"",p:x[2],c:x[3],n:x[5]||""})})}
 var ib=/i2c(\d)/i.exec(h);if(ib){var fi=famI(r.mod),li=I.filter(function(x){return x[0]===fi&&x[1]===ib[1]})[0],dv=/device\W{1,4}([a-z0-9-]{2,24})/i.exec(h);
  r.pistas.push("Linha **i2c"+ib[1]+"**"+(li?" no iPhone "+r.mod+": "+li[2]+".":": veja no esquema quem está nela."));if(dv)r.pistas.push("Componente citado: **"+dv[1]+"**.")}
 var kx=[],re=/com\.apple\.(?:driver\.)?([A-Za-z0-9_]+)\([\d.]+\)/g,k,bk=/Kernel Extensions in backtrace:?([\s\S]{0,1500})/i.exec(s);if(bk){var z=bk[1].split(/last (?:started|loaded) kext/i)[0];while((k=re.exec(z)))if(kx.indexOf(k[1])<0)kx.push(k[1])}
 if(kx.length)r.pistas.push("Drivers no momento da falha: "+kx.slice(0,5).join(", ")+".");
 if(!r.ach.length&&!r.falta)r.vazio=1;
 if(!r.mod&&!/iPad/.test(pr))r.av.push("Não achei o modelo no texto. Ele fica na linha **product**.");
 return r}
var Q={txt:"",res:null,aba:0,q:"",mod:""};window.PANICO={ler:ler,smc:smc,P:P,Q:Q,total:function(){return cat().length}};
/* catálogo para consulta */
var CT=null;function cat(){if(CT)return CT;var o=[];Object.keys(S).forEach(function(f){S[f].forEach(function(r){o.push([FN[f],hx(r[0])+" · "+r[0],r[1],r[2],r[3]||""])})});Object.keys(N).forEach(function(k){o.push(["Sensor",k.toUpperCase().replace("MIC","mic").replace("PRS","Prs"),N[k][0],N[k][1],N[k][2]])});Object.keys(W).forEach(function(k){o.push(["Processo",k,W[k][0],W[k][1],W[k][2]||""])});
 G.forEach(function(g){o.push(["Mensagem",g[1],g[2],g[3],g[5]||"",g[0].source.replace(/\\[a-zA-Z]|[\\()\[\]?*+{}|^$]/g," ")])});I.forEach(function(x){o.push(["I²C, iPhone "+({"6":"6 e 6 Plus","6s":"6s e 6s Plus","7":"7 e 7 Plus","8":"8, 8 Plus e X",XS:"XR, XS e XS Max"})[x[0]],"i2c"+x[1],["i2c"],"M",x[2]])});return CT=o}
function lin(el,t){String(t).split("**").forEach(function(p,i){if(p)el.appendChild(i%2?mk("b",0,p):document.createTextNode(p))});return el}
function pinos(r){return r.p.map(function(k){return P[k][0]}).join(" ou ")}
function laudo(R){return R.map(function(r){return "iPhone "+(r.mod||"?")+(r.ios?" · iOS "+r.ios:"")+(r.data?" · "+r.data:"")+"\n"+r.ach.map(function(a){return "• "+a.t+": "+pinos(a)+" (confiança "+C[a.c].toLowerCase()+")"}).join("\n")}).join("\n\n")+"\n\nIndicação do Leitor de Panic Full da HBTECH. Confirmar com teste."}
function cartao(r,n){var c=mk("div","cbox");c.appendChild(mk("h3",0,(n?n+". ":"")+(r.mod?"iPhone "+r.mod+(r.pt?" (pelo código da placa)":""):r.prod||"Modelo não encontrado")));
 if(r.ios||r.data)c.appendChild(mk("p","hint",[r.ios&&"iOS "+r.ios,r.data].filter(Boolean).join(" · ")));
 if(r.nao){c.appendChild(lin(mk("div","esav al"),"⚠️ "+r.nao));return c}
 if(r.falta){c.appendChild(lin(mk("div","esav al"),"⚠️ O código **"+r.cod.join(", ")+"** muda de peça conforme o modelo. Escolha o iPhone:"));var se=mk("select","fld");se.setAttribute("aria-label","Modelo do iPhone");se.appendChild(new Option("Escolha o modelo",""));Object.keys(F).forEach(function(m){se.appendChild(new Option("iPhone "+m,m))});se.onchange=function(){if(!se.value)return;r.mod=se.value;r.falta=0;r.av=[];r.ach=r.vs.map(function(v){var q=smc(F[r.mod],v);return q?{t:"Código "+hx(v)+" ("+v+")",s:"Sensor do SMC no iPhone "+r.mod,p:q.p,c:q.c,n:q.n}:{t:"Código "+hx(v)+" ("+v+")",s:"Não catalogado para este modelo",p:["dock","front","coil"],c:"B",n:"Solte uma peça por vez e veja quando o código muda."}});drawFerr()};c.appendChild(se);return c}
 if(r.vazio){c.appendChild(lin(mk("div","esav al"),"⚠️ Mensagem ainda não catalogada. Ela está abaixo: procure no catálogo por uma palavra dela."))}
 r.ach.forEach(function(a){var d=mk("div","pnach c"+a.c);d.appendChild(mk("small",0,a.t+(a.s?" · "+a.s:"")));a.p.forEach(function(k,i){var l=mk("div",i?"pn2":"pn1",(i?(a.p.length>1&&/ao mesmo tempo|Soma/.test(a.n)?"e ":"ou "):"")+P[k][1]+" "+P[k][0]);d.appendChild(l)});d.appendChild(mk("span","pnc","Confiança "+C[a.c].toLowerCase()));if(a.n)d.appendChild(mk("p","hint",a.n));c.appendChild(d)});
 if(r.ach.length){var k=r.ach[0].p[0],p=P[k];c.appendChild(mk("h3",0,"Por onde começar"));var u=mk("ol","pnl");p[2].forEach(function(x){u.appendChild(lin(mk("li"),x))});c.appendChild(u);var b=mk("button","btn","🎓 Abrir a aula sobre isso");b.onclick=function(){FT="estudo";esLoad().then(function(){esIr(p[3])},function(){drawFerr()})};c.appendChild(b)}
 r.pistas.forEach(function(x){c.appendChild(lin(mk("div","esav"),"🔎 "+x))});r.av.forEach(function(x){c.appendChild(lin(mk("p","hint"),"⚠️ "+x))});
 if(r.msg){var dt=mk("details","esx"),sm=mk("summary");sm.appendChild(mk("b",0,"Mensagem original"));dt.appendChild(sm);var dc=mk("div","esxc");dc.appendChild(mk("p","pnm",r.msg));dt.appendChild(dc);c.appendChild(dt)}return c}
function analisa(L){Q.res=L.map(ler).filter(Boolean);if(!Q.res.length)return toast("Cole o texto ou escolha um arquivo.");drawFerr();var x=document.getElementById("pnres");if(x)x.scrollIntoView({block:"start"})}
window.drawPanic=function(v){var hd=mk("div","bhd"),bk=mk("button","back","‹");bk.setAttribute("aria-label","Voltar");bk.onclick=function(){FT=null;drawFerr()};var h=mk("h2",0,"Leitor de Panic Full");h.appendChild(mk("small",0,"Descobre a peça por trás do reinício"));hd.appendChild(bk);hd.appendChild(h);v.appendChild(hd);
 var sg=mk("div","pnt");["Ler arquivo","Catálogo"].forEach(function(t,i){var b=mk("button",Q.aba===i?"on":"",t);b.setAttribute("aria-pressed",String(Q.aba===i));b.onclick=function(){Q.aba=i;drawFerr()};sg.appendChild(b)});v.appendChild(sg);
 if(Q.aba)return catalogo(v);
 var c=mk("div","cbox"),f=mk("input"),lb=mk("label","btn pri","📂 Escolher arquivos (um ou vários)");f.type="file";f.multiple=true;f.style.display="none";lb.appendChild(f);f.onchange=function(){var fs=[].slice.call(f.files,0,12);Promise.all(fs.map(function(x){return x.size>8e6?Promise.resolve(""):x.text().catch(function(){return ""})})).then(function(L){Q.txt="";analisa(L)})};c.appendChild(lb);
 var ta=mk("textarea","fld pna");ta.rows=5;ta.placeholder="ou cole aqui o texto do panic-full";ta.setAttribute("aria-label","Texto do panic full");ta.value=Q.txt;ta.spellcheck=false;ta.autocapitalize="off";ta.oninput=function(){Q.txt=ta.value};c.appendChild(ta);
 var go=mk("button","btn pri","Analisar"),cl=mk("button","btn","Limpar");go.onclick=function(){analisa([Q.txt])};cl.onclick=function(){Q.txt="";Q.res=null;drawFerr()};var tw=mk("div","two");tw.appendChild(go);tw.appendChild(cl);c.appendChild(tw);c.appendChild(mk("p","hint","🔒 A leitura é feita neste aparelho. Nada é enviado nem guardado."));v.appendChild(c);
 if(Q.res){var R=Q.res,o=mk("div");o.id="pnres";v.appendChild(o);var ok=R.filter(function(r){return r.ach.length});
  if(ok.length>1){var n={};ok.forEach(function(r){var vis={};r.ach.forEach(function(a){a.p.slice(0,/ao mesmo tempo|Soma/.test(a.n)?3:1).forEach(function(k){if(!vis[k]){vis[k]=1;n[k]=(n[k]||0)+1}})})});var K=Object.keys(n).sort(function(a,b){return n[b]-n[a]}),b=mk("div","cbox");b.appendChild(mk("h3",0,"Resumo de "+ok.length+" arquivos"));K.slice(0,4).forEach(function(k){b.appendChild(mk("p",0,P[k][1]+" "+P[k][0]+": "+n[k]+" de "+ok.length))});b.appendChild(lin(mk("p","hint"),n[K[0]]===ok.length?"Todos apontam para o mesmo lugar: a suspeita é forte.":K.length>2?"Peças variadas: pense em linha compartilhada, bateria ou placa, e não em várias peças ruins.":"Comece pela que mais se repete."));o.appendChild(b)}
  R.forEach(function(r,i){o.appendChild(cartao(r,R.length>1?i+1:0))});
  if(ok.length){var cp=mk("button","btn","📋 Copiar resultado");cp.onclick=function(){copy(laudo(ok),cp)};o.appendChild(cp)}
  o.appendChild(mk("p","hint","O relatório aponta o caminho, e não condena a peça. Confirme com teste antes de cobrar."))}
 else{var a=mk("details","esx"),s=mk("summary");s.appendChild(mk("i",0,"❔"));s.appendChild(mk("b",0,"Onde pegar o arquivo"));a.appendChild(s);var d=mk("div","esxc"),u=mk("ol","pnl");["Ajustes › Privacidade e Segurança › Análise e Melhorias › **Dados de Análise**.","Abra o mais novo que começa com **panic-full**.","Toque em compartilhar e salve em Arquivos, ou copie todo o texto.","Reinicia antes de dar tempo? Pegue pelo computador, com 3uTools ou iMazing.","Use **três ou mais arquivos**: o que se repete é o que vale.","Só tem print? Copie o texto da foto e cole aqui. O leitor corrige a troca de 0 por O."].forEach(function(x){u.appendChild(lin(mk("li"),x))});d.appendChild(u);a.appendChild(d);v.appendChild(a)}};
function catalogo(v){var c=mk("div","cbox");c.appendChild(mk("h3",0,"Consultar um código"));var se=mk("select","fld");se.setAttribute("aria-label","Modelo");se.appendChild(new Option("Modelo",""));Object.keys(F).forEach(function(m){se.appendChild(new Option("iPhone "+m,m))});se.value=Q.mod;var x=mk("input","fld");x.placeholder="0x300000 ou 3145728";x.setAttribute("aria-label","Código");x.autocapitalize="off";x.style.fontSize="16px";x.style.letterSpacing="0";var out=mk("div");
 function calc(){Q.mod=se.value;out.innerHTML="";var t=limpa(x.value.trim());if(!t||!se.value)return;var n=/^(0x)?[0-9a-f]+$/i.test(t)?parseInt(t,/^0x|[a-f]/i.test(t)?16:10):NaN;if(!n)return;var q=smc(F[se.value],n),d=mk("div","pnach c"+(q?q.c:"B"));d.appendChild(mk("small",0,hx(n)+" · "+n));d.appendChild(mk("div","pn1",q?q.p.map(function(k){return P[k][1]+" "+P[k][0]}).join(/ao mesmo tempo|soma/i.test(q.n)&&!/divergem/.test(q.n)?" + ":" ou "):"Não catalogado para este modelo"));if(q){d.appendChild(mk("span","pnc","Confiança "+C[q.c].toLowerCase()));if(q.n)d.appendChild(mk("p","hint",q.n))}out.appendChild(d)}
 se.onchange=calc;x.oninput=calc;c.appendChild(se);c.appendChild(x);c.appendChild(out);v.appendChild(c);
 var A=cat(),s=mk("input","fld");s.type="search";s.placeholder="Buscar: mic2, i2c, NAND, 16 Pro…";s.setAttribute("aria-label","Buscar no catálogo");s.style.fontSize="16px";s.style.letterSpacing="0";s.value=Q.q;v.appendChild(s);var ct=mk("p","hint"),box=mk("div");v.appendChild(ct);v.appendChild(box);
 function pinta(){box.innerHTML="";var q=esNorm(Q.q).trim().split(/\s+/).filter(Boolean),L=A.filter(function(r){if(!r._b)r._b=esNorm(r[0]+" "+r[1]+" "+r[2].map(function(k){return P[k][0]}).join(" ")+" "+r[4]+" "+(r[5]||""));return q.every(function(w){return /^\d\d?$/.test(w)?new RegExp("(^|[^0-9a-z])"+w+"([^0-9a-z]|$)").test(r._b):r._b.indexOf(w)>=0})}),g="";ct.textContent=L.length+" de "+A.length+" entradas";L.slice(0,q.length?200:400).forEach(function(r){if(r[0]!==g){g=r[0];box.appendChild(mk("div","secl",/^\d|SE|iPhone Air/.test(g)?("iPhone "+g).replace("iPhone iPhone","iPhone").toUpperCase():g.toUpperCase()))}var d=mk("div","pnr c"+r[3]);d.appendChild(mk("b",0,r[1]));d.appendChild(mk("span",0,r[2].map(function(k){return P[k][0]}).join(" · ")));if(r[4])d.appendChild(mk("small",0,r[4]));box.appendChild(d)});if(!L.length)box.appendChild(mk("p","hint","Nada encontrado."))}
 s.oninput=function(){Q.q=s.value;pinta()};pinta();v.appendChild(mk("p","hint","Faixa verde: confiança alta. Laranja: média. Cinza: baixa, poucas fontes. Compilado de iFixit, Repair Wiki, REWA, Foneday, VCC Board Repairs, NoPowerFix, iRepair Rimini, Pixes, Anees Kokadan e relatos em fóruns."))}
})();
