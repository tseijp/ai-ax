# ai-ax package DAG

packages 196 / edges 422 / cycles 0

四角 = declarative、角丸 = procedural、六角 = share。太い実線 = 親から子、薄い青の点線 = 祖先の share、ごく薄い灰の点線 = `@ai-ax/share`、赤の太線 = 規則の外。share への edge は先に描くので他の線の下に入る。node の数字は src の行数。

```mermaid
flowchart LR
    classDef declarative fill:#202124,stroke:#f1f3f4,color:#f1f3f4
    classDef procedural fill:#3c4043,stroke:#bdc1c6,color:#f1f3f4
    classDef share fill:#202124,stroke:#5f6368,color:#9aa0a6
    subgraph client
        n0["client<br/>44L"]:::declarative
        n1["client-db<br/>52L"]:::declarative
        n2["compiler<br/>14L"]:::declarative
        n3["parse<br/>40L"]:::declarative
        n4(["csv<br/>25L"]):::procedural
        n5["plan<br/>112L"]:::declarative
        n6(["cursor<br/>46L"]):::procedural
        n7(["name<br/>27L"]):::procedural
        n8{{"share<br/>20L"}}:::share
        n9["executer<br/>43L"]:::declarative
        n10["dom<br/>185L"]:::declarative
        n11["state<br/>64L"]:::declarative
        n12["wire<br/>23L"]:::declarative
        n13{{"share<br/>17L"}}:::share
        n14{{"share<br/>109L"}}:::share
        n15["client-ui<br/>22L"]:::declarative
        n16["chat<br/>45L"]:::declarative
        n17["compiler<br/>15L"]:::declarative
        n18["parse<br/>44L"]:::declarative
        n19(["items<br/>31L"]):::procedural
        n20["plan<br/>61L"]:::declarative
        n21["deck<br/>37L"]:::declarative
        n22(["habit<br/>14L"]):::procedural
        n23(["history<br/>32L"]):::procedural
        n24["turn<br/>32L"]:::declarative
        n25(["speech<br/>17L"]):::procedural
        n26(["talk<br/>35L"]):::procedural
        n27{{"share<br/>18L"}}:::share
        n28["executer<br/>30L"]:::declarative
        n29["dom<br/>229L"]:::declarative
        n30["voice<br/>76L"]:::declarative
        n31["wire<br/>25L"]:::declarative
        n32{{"share<br/>160L"}}:::share
        n33["drive<br/>37L"]:::declarative
        n34["compiler<br/>14L"]:::declarative
        n35["parse<br/>24L"]:::declarative
        n36(["keys<br/>14L"]):::procedural
        n37["plan<br/>39L"]:::declarative
        n38["file<br/>32L"]:::declarative
        n39["nav<br/>31L"]:::declarative
        n40{{"share<br/>22L"}}:::share
        n41["executer<br/>24L"]:::declarative
        n42["dom<br/>274L"]:::declarative
        n43(["rows<br/>118L"]):::procedural
        n44["route<br/>55L"]:::declarative
        n45(["gesture<br/>250L"]):::procedural
        n46{{"share<br/>131L"}}:::share
        n47["excel<br/>31L"]:::declarative
        n48["compiler<br/>14L"]:::declarative
        n49["parse<br/>12L"]:::declarative
        n50["plan<br/>27L"]:::declarative
        n51(["query<br/>16L"]):::procedural
        n52["executer<br/>9L"]:::declarative
        n53["dom<br/>45L"]:::declarative
        n54{{"share<br/>13L"}}:::share
        n55["form<br/>31L"]:::declarative
        n56["compiler<br/>14L"]:::declarative
        n57["parse<br/>12L"]:::declarative
        n58["plan<br/>27L"]:::declarative
        n59(["row<br/>7L"]):::procedural
        n60["executer<br/>19L"]:::declarative
        n61["dom<br/>44L"]:::declarative
        n62{{"share<br/>13L"}}:::share
        n63["plan<br/>31L"]:::declarative
        n64["compiler<br/>14L"]:::declarative
        n65["parse<br/>15L"]:::declarative
        n66["plan<br/>30L"]:::declarative
        n67(["date<br/>26L"]):::procedural
        n68["executer<br/>9L"]:::declarative
        n69["dom<br/>68L"]:::declarative
        n70{{"share<br/>13L"}}:::share
        n71["slide<br/>31L"]:::declarative
        n72["compiler<br/>14L"]:::declarative
        n73["parse<br/>14L"]:::declarative
        n74["plan<br/>29L"]:::declarative
        n75(["grid<br/>33L"]):::procedural
        n76["executer<br/>9L"]:::declarative
        n77["dom<br/>52L"]:::declarative
        n78{{"share<br/>13L"}}:::share
        n79{{"share<br/>329L"}}:::share
    end
    subgraph core
        n80["core<br/>143L"]:::declarative
        n81["compiler<br/>9L"]:::declarative
        n82["parse<br/>25L"]:::declarative
        n83(["check<br/>10L"]):::procedural
        n84["plan<br/>20L"]:::declarative
        n85(["side<br/>6L"]):::procedural
        n86{{"share<br/>2L"}}:::share
        n87["executer<br/>59L"]:::declarative
        n88["tree<br/>39L"]:::declarative
        n89["wire<br/>51L"]:::declarative
        n90{{"share<br/>22L"}}:::share
        n91{{"share<br/>32L"}}:::share
    end
    subgraph hono
        n92["hono<br/>35L"]:::declarative
        n93["compiler<br/>10L"]:::declarative
        n94["parse<br/>23L"]:::declarative
        n95(["path<br/>10L"]):::procedural
        n96["plan<br/>20L"]:::declarative
        n97(["guard<br/>12L"]):::procedural
        n98{{"share<br/>14L"}}:::share
        n99["executer<br/>74L"]:::declarative
        n100["auth<br/>75L"]:::declarative
        n101["relay<br/>53L"]:::declarative
        n102{{"share<br/>7L"}}:::share
        n103{{"share<br/>99L"}}:::share
    end
    subgraph server
        n104["server<br/>101L"]:::declarative
        n105["server-ai<br/>43L"]:::declarative
        n106["compiler<br/>14L"]:::declarative
        n107["parse<br/>36L"]:::declarative
        n108(["check<br/>19L"]):::procedural
        n109["plan<br/>17L"]:::declarative
        n110(["body<br/>46L"]):::procedural
        n111{{"share<br/>4L"}}:::share
        n112["executer<br/>37L"]:::declarative
        n113["claude<br/>46L"]:::declarative
        n114(["sse<br/>68L"]):::procedural
        n115["sandbox<br/>25L"]:::declarative
        n116(["wrap<br/>27L"]):::procedural
        n117{{"share<br/>11L"}}:::share
        n118{{"share<br/>56L"}}:::share
        n119["server-db<br/>50L"]:::declarative
        n120["compiler<br/>14L"]:::declarative
        n121["parse<br/>46L"]:::declarative
        n122(["check<br/>39L"]):::procedural
        n123["plan<br/>13L"]:::declarative
        n124["sync<br/>77L"]:::declarative
        n125["write<br/>89L"]:::declarative
        n126["table<br/>65L"]:::declarative
        n127{{"share<br/>337L"}}:::share
        n128{{"share<br/>22L"}}:::share
        n129["executer<br/>89L"]:::declarative
        n130["sqlite<br/>72L"]:::declarative
        n131["page<br/>123L"]:::declarative
        n132["store<br/>119L"]:::declarative
        n133(["codec<br/>106L"]):::procedural
        n134(["frame<br/>19L"]):::procedural
        n135(["guard<br/>22L"]):::procedural
        n136["tree<br/>74L"]:::declarative
        n137{{"share<br/>10L"}}:::share
        n138{{"share<br/>180L"}}:::share
        n139["drive<br/>30L"]:::declarative
        n140["compiler<br/>9L"]:::declarative
        n141["parse<br/>30L"]:::declarative
        n142(["check<br/>18L"]):::procedural
        n143["plan<br/>85L"]:::declarative
        n144(["name<br/>27L"]):::procedural
        n145["executer<br/>54L"]:::declarative
        n146["tree<br/>35L"]:::declarative
        n147(["entry<br/>48L"]):::procedural
        n148{{"share<br/>177L"}}:::share
    end
    subgraph test
        n149["test<br/>6L"]:::declarative
        n150["test-ai<br/>7L"]:::declarative
        n151["compiler<br/>8L"]:::declarative
        n152["parse<br/>7L"]:::declarative
        n153["tmp<br/>4L"]:::declarative
        n154(["tmp<br/>4L"]):::procedural
        n155["plan<br/>7L"]:::declarative
        n156["tmp<br/>4L"]:::declarative
        n157(["tmp<br/>4L"]):::procedural
        n158{{"share<br/>4L"}}:::share
        n159["executer<br/>7L"]:::declarative
        n160["tmp<br/>7L"]:::declarative
        n161["tmp<br/>4L"]:::declarative
        n162(["tmp<br/>4L"]):::procedural
        n163{{"share<br/>4L"}}:::share
        n164{{"share<br/>4L"}}:::share
        n165["test-db<br/>7L"]:::declarative
        n166["compiler<br/>8L"]:::declarative
        n167["parse<br/>7L"]:::declarative
        n168["tmp<br/>4L"]:::declarative
        n169(["tmp<br/>4L"]):::procedural
        n170["plan<br/>7L"]:::declarative
        n171["tmp<br/>4L"]:::declarative
        n172(["tmp<br/>4L"]):::procedural
        n173{{"share<br/>4L"}}:::share
        n174["executer<br/>7L"]:::declarative
        n175["tmp<br/>7L"]:::declarative
        n176["tmp<br/>4L"]:::declarative
        n177(["tmp<br/>4L"]):::procedural
        n178{{"share<br/>4L"}}:::share
        n179{{"share<br/>4L"}}:::share
        n180["test-ui<br/>7L"]:::declarative
        n181["compiler<br/>8L"]:::declarative
        n182["parse<br/>7L"]:::declarative
        n183["tmp<br/>4L"]:::declarative
        n184(["tmp<br/>4L"]):::procedural
        n185["plan<br/>7L"]:::declarative
        n186["tmp<br/>4L"]:::declarative
        n187(["tmp<br/>4L"]):::procedural
        n188{{"share<br/>4L"}}:::share
        n189["executer<br/>7L"]:::declarative
        n190["tmp<br/>7L"]:::declarative
        n191["tmp<br/>4L"]:::declarative
        n192(["tmp<br/>4L"]):::procedural
        n193{{"share<br/>4L"}}:::share
        n194{{"share<br/>4L"}}:::share
    end
    subgraph share
        n195{{"share<br/>562L"}}:::share
    end
    n0 -.-> n195
    n1 -.-> n195
    n2 -.-> n195
    n5 -.-> n195
    n8 -.-> n195
    n9 -.-> n195
    n10 -.-> n195
    n16 -.-> n195
    n17 -.-> n195
    n20 -.-> n195
    n21 -.-> n195
    n24 -.-> n195
    n27 -.-> n195
    n29 -.-> n195
    n31 -.-> n195
    n33 -.-> n195
    n34 -.-> n195
    n37 -.-> n195
    n38 -.-> n195
    n39 -.-> n195
    n40 -.-> n195
    n43 -.-> n195
    n45 -.-> n195
    n46 -.-> n195
    n47 -.-> n195
    n48 -.-> n195
    n50 -.-> n195
    n55 -.-> n195
    n56 -.-> n195
    n58 -.-> n195
    n63 -.-> n195
    n64 -.-> n195
    n66 -.-> n195
    n71 -.-> n195
    n72 -.-> n195
    n74 -.-> n195
    n79 -.-> n195
    n80 -.-> n195
    n81 -.-> n195
    n82 -.-> n195
    n84 -.-> n195
    n87 -.-> n195
    n88 -.-> n195
    n90 -.-> n195
    n91 -.-> n195
    n92 -.-> n195
    n93 -.-> n195
    n96 -.-> n195
    n97 -.-> n195
    n99 -.-> n195
    n100 -.-> n195
    n101 -.-> n195
    n104 -.-> n195
    n105 -.-> n195
    n106 -.-> n195
    n109 -.-> n195
    n112 -.-> n195
    n119 -.-> n195
    n120 -.-> n195
    n123 -.-> n195
    n124 -.-> n195
    n125 -.-> n195
    n126 -.-> n195
    n127 -.-> n195
    n129 -.-> n195
    n132 -.-> n195
    n139 -.-> n195
    n140 -.-> n195
    n143 -.-> n195
    n144 -.-> n195
    n145 -.-> n195
    n146 -.-> n195
    n147 -.-> n195
    n148 -.-> n195
    n149 -.-> n195
    n1 -.-> n14
    n2 -.-> n14
    n3 -.-> n14
    n5 -.-> n14
    n5 -.-> n8
    n6 -.-> n14
    n8 -.-> n14
    n9 -.-> n14
    n10 -.-> n14
    n10 -.-> n13
    n11 -.-> n14
    n12 -.-> n14
    n15 -.-> n79
    n16 -.-> n32
    n16 -.-> n79
    n17 -.-> n32
    n18 -.-> n32
    n19 -.-> n32
    n20 -.-> n32
    n20 -.-> n79
    n20 -.-> n27
    n21 -.-> n79
    n21 -.-> n32
    n21 -.-> n27
    n22 -.-> n32
    n23 -.-> n32
    n24 -.-> n79
    n24 -.-> n32
    n24 -.-> n27
    n26 -.-> n32
    n27 -.-> n32
    n28 -.-> n79
    n28 -.-> n32
    n29 -.-> n79
    n29 -.-> n32
    n30 -.-> n79
    n30 -.-> n32
    n31 -.-> n79
    n31 -.-> n32
    n33 -.-> n46
    n33 -.-> n79
    n34 -.-> n46
    n35 -.-> n46
    n37 -.-> n46
    n37 -.-> n40
    n37 -.-> n79
    n38 -.-> n79
    n38 -.-> n46
    n38 -.-> n40
    n39 -.-> n79
    n39 -.-> n46
    n39 -.-> n40
    n40 -.-> n79
    n40 -.-> n46
    n41 -.-> n79
    n42 -.-> n46
    n42 -.-> n79
    n43 -.-> n46
    n44 -.-> n79
    n44 -.-> n46
    n45 -.-> n79
    n45 -.-> n46
    n47 -.-> n54
    n47 -.-> n79
    n48 -.-> n54
    n49 -.-> n54
    n50 -.-> n54
    n50 -.-> n79
    n52 -.-> n79
    n53 -.-> n79
    n53 -.-> n54
    n55 -.-> n62
    n55 -.-> n79
    n56 -.-> n62
    n57 -.-> n62
    n58 -.-> n62
    n58 -.-> n79
    n60 -.-> n79
    n61 -.-> n79
    n61 -.-> n62
    n63 -.-> n70
    n63 -.-> n79
    n64 -.-> n70
    n65 -.-> n70
    n66 -.-> n70
    n66 -.-> n79
    n68 -.-> n79
    n69 -.-> n79
    n69 -.-> n70
    n71 -.-> n78
    n71 -.-> n79
    n72 -.-> n78
    n73 -.-> n78
    n74 -.-> n78
    n74 -.-> n79
    n76 -.-> n79
    n77 -.-> n79
    n77 -.-> n78
    n80 -.-> n91
    n81 -.-> n86
    n82 -.-> n91
    n84 -.-> n91
    n85 -.-> n91
    n87 -.-> n91
    n87 -.-> n90
    n88 -.-> n91
    n89 -.-> n91
    n92 -.-> n103
    n93 -.-> n103
    n94 -.-> n103
    n94 -.-> n98
    n95 -.-> n103
    n96 -.-> n98
    n96 -.-> n103
    n97 -.-> n103
    n99 -.-> n103
    n99 -.-> n102
    n100 -.-> n103
    n101 -.-> n103
    n105 -.-> n118
    n106 -.-> n118
    n106 -.-> n111
    n107 -.-> n118
    n109 -.-> n118
    n110 -.-> n118
    n112 -.-> n118
    n113 -.-> n118
    n113 -.-> n117
    n115 -.-> n118
    n116 -.-> n118
    n119 -.-> n138
    n120 -.-> n138
    n121 -.-> n138
    n121 -.-> n128
    n123 -.-> n138
    n124 -.-> n138
    n124 -.-> n127
    n125 -.-> n138
    n125 -.-> n128
    n125 -.-> n127
    n126 -.-> n138
    n126 -.-> n127
    n127 -.-> n138
    n128 -.-> n138
    n129 -.-> n138
    n129 -.-> n137
    n130 -.-> n138
    n131 -.-> n138
    n132 -.-> n138
    n133 -.-> n138
    n134 -.-> n138
    n136 -.-> n138
    n139 -.-> n148
    n140 -.-> n148
    n141 -.-> n148
    n142 -.-> n148
    n143 -.-> n148
    n144 -.-> n148
    n145 -.-> n148
    n146 -.-> n148
    n147 -.-> n148
    n150 -.-> n164
    n151 -.-> n164
    n151 -.-> n158
    n152 -.-> n158
    n155 -.-> n158
    n159 -.-> n164
    n159 -.-> n163
    n160 -.-> n163
    n165 -.-> n179
    n166 -.-> n179
    n166 -.-> n173
    n167 -.-> n173
    n170 -.-> n173
    n174 -.-> n179
    n174 -.-> n178
    n175 -.-> n178
    n180 -.-> n194
    n181 -.-> n194
    n181 -.-> n188
    n182 -.-> n188
    n185 -.-> n188
    n189 -.-> n194
    n189 -.-> n193
    n190 -.-> n193
    n1 --> n2
    n1 --> n9
    n2 --> n5
    n2 --> n3
    n3 --> n4
    n5 --> n6
    n5 --> n7
    n9 --> n10
    n9 --> n11
    n11 --> n12
    n15 --> n16
    n15 --> n33
    n15 --> n47
    n15 --> n55
    n15 --> n63
    n15 --> n71
    n16 --> n17
    n16 --> n28
    n17 --> n20
    n17 --> n18
    n18 --> n19
    n20 --> n24
    n20 --> n21
    n21 --> n22
    n21 --> n23
    n24 --> n26
    n24 --> n25
    n28 --> n29
    n28 --> n31
    n28 --> n30
    n33 --> n34
    n33 --> n41
    n34 --> n37
    n34 --> n35
    n35 --> n36
    n37 --> n39
    n37 --> n38
    n41 --> n42
    n41 --> n44
    n41 --> n45
    n42 --> n43
    n47 --> n48
    n47 --> n52
    n48 --> n50
    n48 --> n49
    n50 --> n51
    n52 --> n53
    n55 --> n56
    n55 --> n60
    n56 --> n58
    n56 --> n57
    n58 --> n59
    n60 --> n61
    n63 --> n64
    n63 --> n68
    n64 --> n66
    n64 --> n65
    n66 --> n67
    n68 --> n69
    n71 --> n72
    n71 --> n76
    n72 --> n74
    n72 --> n73
    n74 --> n75
    n76 --> n77
    n80 --> n81
    n80 --> n87
    n81 --> n82
    n81 --> n84
    n82 --> n83
    n84 --> n85
    n87 --> n88
    n88 --> n89
    n92 --> n93
    n92 --> n99
    n93 --> n94
    n93 --> n96
    n94 --> n95
    n96 --> n97
    n99 --> n100
    n99 --> n101
    n104 --> n139
    n105 --> n106
    n105 --> n112
    n106 --> n107
    n106 --> n109
    n107 --> n108
    n109 --> n110
    n112 --> n113
    n112 --> n115
    n113 --> n114
    n115 --> n116
    n119 --> n120
    n119 --> n129
    n120 --> n121
    n120 --> n123
    n121 --> n122
    n123 --> n124
    n123 --> n125
    n125 --> n126
    n129 --> n130
    n129 --> n136
    n130 --> n131
    n130 --> n135
    n131 --> n132
    n131 --> n134
    n132 --> n133
    n139 --> n140
    n139 --> n145
    n140 --> n141
    n140 --> n143
    n141 --> n142
    n143 --> n144
    n145 --> n146
    n146 --> n147
    n149 --> n150
    n149 --> n165
    n149 --> n180
    n150 --> n151
    n150 --> n159
    n151 --> n152
    n151 --> n155
    n152 --> n153
    n152 --> n154
    n155 --> n156
    n155 --> n157
    n159 --> n160
    n160 --> n161
    n160 --> n162
    n165 --> n166
    n165 --> n174
    n166 --> n167
    n166 --> n170
    n167 --> n168
    n167 --> n169
    n170 --> n171
    n170 --> n172
    n174 --> n175
    n175 --> n176
    n175 --> n177
    n180 --> n181
    n180 --> n189
    n181 --> n182
    n181 --> n185
    n182 --> n183
    n182 --> n184
    n185 --> n186
    n185 --> n187
    n189 --> n190
    n190 --> n191
    n190 --> n192
    n1 ==> n10
    n80 ==> n1
    n80 ==> n15
    n80 ==> n0
    n80 ==> n92
    n80 ==> n105
    n80 ==> n119
    n80 ==> n104
    n80 ==> n150
    n80 ==> n165
    n80 ==> n180
    linkStyle 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74 stroke:#9aa0a6,stroke-width:0.5px,stroke-opacity:0.3
    linkStyle 75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259 stroke:#8ab4f8,stroke-width:1px,stroke-opacity:0.45
    linkStyle 260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410 stroke:#f1f3f4,stroke-width:2px
    linkStyle 411,412,413,414,415,416,417,418,419,420,421 stroke:#f28b82,stroke-width:3px
```

## directory の木 (D = declarative、P = procedural、S = share)

```
D client  44L  child:0 share:1 cross:0 in:1
    D client-db  52L  child:2 share:2 cross:1 in:1
        D compiler  14L  child:2 share:2 cross:0 in:1
            D parse  40L  child:1 share:1 cross:0 in:1
                P csv  25L  child:0 share:0 cross:0 in:1
            D plan  112L  child:2 share:3 cross:0 in:1
                P cursor  46L  child:0 share:1 cross:0 in:1
                P name  27L  child:0 share:0 cross:0 in:1
            S share  20L  child:0 share:2 cross:0 in:1
        D executer  43L  child:2 share:2 cross:0 in:1
            D dom  185L  child:0 share:3 cross:0 in:2
            D state  64L  child:1 share:1 cross:0 in:1
                D wire  23L  child:0 share:1 cross:0 in:1
            S share  17L  child:0 share:0 cross:0 in:1
        S share  109L  child:0 share:0 cross:0 in:10
    D client-ui  22L  child:6 share:1 cross:0 in:1
        D chat  45L  child:2 share:3 cross:0 in:1
            D compiler  15L  child:2 share:2 cross:0 in:1
                D parse  44L  child:1 share:1 cross:0 in:1
                    P items  31L  child:0 share:1 cross:0 in:1
                D plan  61L  child:2 share:4 cross:0 in:1
                    D deck  37L  child:2 share:4 cross:0 in:1
                        P habit  14L  child:0 share:1 cross:0 in:1
                        P history  32L  child:0 share:1 cross:0 in:1
                    D turn  32L  child:2 share:4 cross:0 in:1
                        P speech  17L  child:0 share:0 cross:0 in:1
                        P talk  35L  child:0 share:1 cross:0 in:1
                    S share  18L  child:0 share:2 cross:0 in:3
            D executer  30L  child:3 share:2 cross:0 in:1
                D dom  229L  child:0 share:3 cross:0 in:1
                D voice  76L  child:0 share:2 cross:0 in:1
                D wire  25L  child:0 share:3 cross:0 in:1
            S share  160L  child:0 share:0 cross:0 in:15
        D drive  37L  child:2 share:3 cross:0 in:1
            D compiler  14L  child:2 share:2 cross:0 in:1
                D parse  24L  child:1 share:1 cross:0 in:1
                    P keys  14L  child:0 share:0 cross:0 in:1
                D plan  39L  child:2 share:4 cross:0 in:1
                    D file  32L  child:0 share:4 cross:0 in:1
                    D nav  31L  child:0 share:4 cross:0 in:1
                    S share  22L  child:0 share:3 cross:0 in:3
            D executer  24L  child:3 share:1 cross:0 in:1
                D dom  274L  child:1 share:2 cross:0 in:1
                    P rows  118L  child:0 share:2 cross:0 in:1
                D route  55L  child:0 share:2 cross:0 in:1
                P gesture  250L  child:0 share:3 cross:0 in:1
            S share  131L  child:0 share:1 cross:0 in:11
        D excel  31L  child:2 share:3 cross:0 in:1
            D compiler  14L  child:2 share:2 cross:0 in:1
                D parse  12L  child:0 share:1 cross:0 in:1
                D plan  27L  child:1 share:3 cross:0 in:1
                    P query  16L  child:0 share:0 cross:0 in:1
            D executer  9L  child:1 share:1 cross:0 in:1
                D dom  45L  child:0 share:2 cross:0 in:1
            S share  13L  child:0 share:0 cross:0 in:5
        D form  31L  child:2 share:3 cross:0 in:1
            D compiler  14L  child:2 share:2 cross:0 in:1
                D parse  12L  child:0 share:1 cross:0 in:1
                D plan  27L  child:1 share:3 cross:0 in:1
                    P row  7L  child:0 share:0 cross:0 in:1
            D executer  19L  child:1 share:1 cross:0 in:1
                D dom  44L  child:0 share:2 cross:0 in:1
            S share  13L  child:0 share:0 cross:0 in:5
        D plan  31L  child:2 share:3 cross:0 in:1
            D compiler  14L  child:2 share:2 cross:0 in:1
                D parse  15L  child:0 share:1 cross:0 in:1
                D plan  30L  child:1 share:3 cross:0 in:1
                    P date  26L  child:0 share:0 cross:0 in:1
            D executer  9L  child:1 share:1 cross:0 in:1
                D dom  68L  child:0 share:2 cross:0 in:1
            S share  13L  child:0 share:0 cross:0 in:5
        D slide  31L  child:2 share:3 cross:0 in:1
            D compiler  14L  child:2 share:2 cross:0 in:1
                D parse  14L  child:0 share:1 cross:0 in:1
                D plan  29L  child:1 share:3 cross:0 in:1
                    P grid  33L  child:0 share:0 cross:0 in:1
            D executer  9L  child:1 share:1 cross:0 in:1
                D dom  52L  child:0 share:2 cross:0 in:1
            S share  13L  child:0 share:0 cross:0 in:5
        S share  329L  child:0 share:1 cross:0 in:34
D core  143L  child:2 share:2 cross:10 in:0
    D compiler  9L  child:2 share:2 cross:0 in:1
        D parse  25L  child:1 share:2 cross:0 in:1
            P check  10L  child:0 share:0 cross:0 in:1
        D plan  20L  child:1 share:2 cross:0 in:1
            P side  6L  child:0 share:1 cross:0 in:1
        S share  2L  child:0 share:0 cross:0 in:1
    D executer  59L  child:1 share:3 cross:0 in:1
        D tree  39L  child:1 share:2 cross:0 in:1
            D wire  51L  child:0 share:1 cross:0 in:1
        S share  22L  child:0 share:1 cross:0 in:1
    S share  32L  child:0 share:1 cross:0 in:7
D hono  35L  child:2 share:2 cross:0 in:1
    D compiler  10L  child:2 share:2 cross:0 in:1
        D parse  23L  child:1 share:2 cross:0 in:1
            P path  10L  child:0 share:1 cross:0 in:1
        D plan  20L  child:1 share:3 cross:0 in:1
            P guard  12L  child:0 share:2 cross:0 in:1
        S share  14L  child:0 share:0 cross:0 in:2
    D executer  74L  child:2 share:3 cross:0 in:1
        D auth  75L  child:0 share:2 cross:0 in:1
        D relay  53L  child:0 share:2 cross:0 in:1
        S share  7L  child:0 share:0 cross:0 in:1
    S share  99L  child:0 share:0 cross:0 in:9
D server  101L  child:1 share:1 cross:0 in:1
    D server-ai  43L  child:2 share:2 cross:0 in:1
        D compiler  14L  child:2 share:3 cross:0 in:1
            D parse  36L  child:1 share:1 cross:0 in:1
                P check  19L  child:0 share:0 cross:0 in:1
            D plan  17L  child:1 share:2 cross:0 in:1
                P body  46L  child:0 share:1 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:1
        D executer  37L  child:2 share:2 cross:0 in:1
            D claude  46L  child:1 share:2 cross:0 in:1
                P sse  68L  child:0 share:0 cross:0 in:1
            D sandbox  25L  child:1 share:1 cross:0 in:1
                P wrap  27L  child:0 share:1 cross:0 in:1
            S share  11L  child:0 share:0 cross:0 in:1
        S share  56L  child:0 share:0 cross:0 in:9
    D server-db  50L  child:2 share:2 cross:0 in:1
        D compiler  14L  child:2 share:2 cross:0 in:1
            D parse  46L  child:1 share:2 cross:0 in:1
                P check  39L  child:0 share:0 cross:0 in:1
            D plan  13L  child:2 share:2 cross:0 in:1
                D sync  77L  child:0 share:3 cross:0 in:1
                D write  89L  child:1 share:4 cross:0 in:1
                    D table  65L  child:0 share:3 cross:0 in:1
                S share  337L  child:0 share:2 cross:0 in:3
            S share  22L  child:0 share:1 cross:0 in:2
        D executer  89L  child:2 share:3 cross:0 in:1
            D sqlite  72L  child:2 share:1 cross:0 in:1
                D page  123L  child:2 share:1 cross:0 in:1
                    D store  119L  child:1 share:2 cross:0 in:1
                        P codec  106L  child:0 share:1 cross:0 in:1
                    P frame  19L  child:0 share:1 cross:0 in:1
                P guard  22L  child:0 share:0 cross:0 in:1
            D tree  74L  child:0 share:1 cross:0 in:1
            S share  10L  child:0 share:0 cross:0 in:1
        S share  180L  child:0 share:0 cross:0 in:16
    D drive  30L  child:2 share:2 cross:0 in:1
        D compiler  9L  child:2 share:2 cross:0 in:1
            D parse  30L  child:1 share:1 cross:0 in:1
                P check  18L  child:0 share:1 cross:0 in:1
            D plan  85L  child:1 share:2 cross:0 in:1
                P name  27L  child:0 share:2 cross:0 in:1
        D executer  54L  child:1 share:2 cross:0 in:1
            D tree  35L  child:1 share:2 cross:0 in:1
                P entry  48L  child:0 share:2 cross:0 in:1
        S share  177L  child:0 share:1 cross:0 in:9
D test  6L  child:3 share:1 cross:0 in:0
    D test-ai  7L  child:2 share:1 cross:0 in:2
        D compiler  8L  child:2 share:2 cross:0 in:1
            D parse  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            D plan  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:3
        D executer  7L  child:1 share:2 cross:0 in:1
            D tmp  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:2
        S share  4L  child:0 share:0 cross:0 in:3
    D test-db  7L  child:2 share:1 cross:0 in:2
        D compiler  8L  child:2 share:2 cross:0 in:1
            D parse  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            D plan  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:3
        D executer  7L  child:1 share:2 cross:0 in:1
            D tmp  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:2
        S share  4L  child:0 share:0 cross:0 in:3
    D test-ui  7L  child:2 share:1 cross:0 in:2
        D compiler  8L  child:2 share:2 cross:0 in:1
            D parse  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            D plan  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:3
        D executer  7L  child:1 share:2 cross:0 in:1
            D tmp  7L  child:2 share:1 cross:0 in:1
                D tmp  4L  child:0 share:0 cross:0 in:1
                P tmp  4L  child:0 share:0 cross:0 in:1
            S share  4L  child:0 share:0 cross:0 in:2
        S share  4L  child:0 share:0 cross:0 in:3
S share  562L  child:0 share:0 cross:0 in:75
```

## 領域ごとの行数 (declarative : procedural + share)

| area   | packages | declarative | procedural | ratio |
| ------ | -------- | ----------- | ---------- | ----- |
| client | 80       | 2324        | 1549       | 1.50  |
| core   | 12       | 346         | 72         | 4.81  |
| hono   | 12       | 290         | 142        | 2.04  |
| server | 45       | 1393        | 1236       | 1.13  |
| test   | 46       | 171         | 72         | 2.38  |
| share  | 1        | 0           | 562        | 0.00  |

## 子 package への edge 数の分布

| child edges | packages | 該当                                                        |
| ----------- | -------- | ----------------------------------------------------------- |
| 0           | 107      |                                                             |
| 1           | 34       |                                                             |
| 2           | 51       |                                                             |
| 3           | 3        | `client-ui-chat-executer` `client-ui-drive-executer` `test` |
| 6           | 1        | `client-ui`                                                 |

## import される本数の上位

| package                 | kind  | in  |
| ----------------------- | ----- | --- |
| `share`                 | share | 75  |
| `client-ui-share`       | share | 34  |
| `server-db-share`       | share | 16  |
| `client-ui-chat-share`  | share | 15  |
| `client-ui-drive-share` | share | 11  |
| `client-db-share`       | share | 10  |
| `hono-share`            | share | 9   |
| `server-ai-share`       | share | 9   |
| `server-drive-share`    | share | 9   |
| `core-share`            | share | 7   |

## 規則の外の edge (兄弟、祖先以外の share、子孫の飛び越し)

| from        | to                       |
| ----------- | ------------------------ |
| `client-db` | `client-db-executer-dom` |
| `core`      | `client-db`              |
| `core`      | `client-ui`              |
| `core`      | `client`                 |
| `core`      | `hono`                   |
| `core`      | `server-ai`              |
| `core`      | `server-db`              |
| `core`      | `server`                 |
| `core`      | `test-ai`                |
| `core`      | `test-db`                |
| `core`      | `test-ui`                |

## 循環

0 件

## 外部 package への依存

| package                                       | externals                                               |
| --------------------------------------------- | ------------------------------------------------------- |
| `client`                                      | y-partyserver                                           |
| `client-db`                                   | react                                                   |
| `client-db-compiler-plan`                     | xxx                                                     |
| `client-db-executer-dom`                      | react                                                   |
| `client-db-share`                             | yjs                                                     |
| `client-ui-chat-executer-dom`                 | react                                                   |
| `client-ui-drive-executer-dom`                | react                                                   |
| `client-ui-drive-executer-procedural-gesture` | xxx                                                     |
| `client-ui-excel-executer-dom`                | react                                                   |
| `client-ui-form-executer-dom`                 | react                                                   |
| `client-ui-plan-executer-dom`                 | react                                                   |
| `client-ui-slide-executer-dom`                | react                                                   |
| `client-ui-share`                             | react                                                   |
| `core`                                        | yjs, zod                                                |
| `hono`                                        | hono                                                    |
| `hono-executer`                               | hono                                                    |
| `hono-executer-auth`                          | @auth/core, @hono/auth-js, hono                         |
| `hono-executer-relay`                         | @hono/mcp, @modelcontextprotocol/sdk, hono, partyserver |
| `server`                                      | y-partyserver                                           |
| `server-db-compiler-plan-sync`                | _mark, _meta, _style, drizzle-orm, sqlite_master        |
| `server-db-compiler-plan-write`               | drizzle-orm                                             |
| `server-db-compiler-plan-write-table`         | drizzle-orm                                             |
| `server-db-compiler-plan-share`               | drizzle-orm                                             |
| `server-db-executer-sqlite`                   | wa-sqlite                                               |
| `server-db-executer-sqlite-page`              | wa-sqlite                                               |
| `server-db-executer-sqlite-procedural-guard`  | wa-sqlite                                               |
| `server-db-executer-tree`                     | yjs                                                     |
| `server-db-share`                             | yjs                                                     |
| `server-drive-executer-tree`                  | yjs                                                     |
| `server-drive-share`                          | yjs                                                     |
