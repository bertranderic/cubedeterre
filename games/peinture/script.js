const artworks = [
  { file: "peinture_dessin/peinture (1).jpg", title: "Oeuvre 001" },
  { file: "peinture_dessin/peinture (10).jpg", title: "Oeuvre 002" },
  { file: "peinture_dessin/peinture (100).jpg", title: "Oeuvre 003" },
  { file: "peinture_dessin/peinture (101).jpg", title: "Oeuvre 004" },
  { file: "peinture_dessin/peinture (102).jpg", title: "Oeuvre 005" },
  { file: "peinture_dessin/peinture (103).jpg", title: "Oeuvre 006" },
  { file: "peinture_dessin/peinture (104).jpg", title: "Oeuvre 007" },
  { file: "peinture_dessin/peinture (105).jpg", title: "Oeuvre 008" },
  { file: "peinture_dessin/peinture (106).jpg", title: "Oeuvre 009" },
  { file: "peinture_dessin/peinture (107).jpg", title: "Oeuvre 010" },
  { file: "peinture_dessin/peinture (108).jpg", title: "Oeuvre 011" },
  { file: "peinture_dessin/peinture (109).jpg", title: "Oeuvre 012" },
  { file: "peinture_dessin/peinture (11).jpg", title: "Oeuvre 013" },
  { file: "peinture_dessin/peinture (110).jpg", title: "Oeuvre 014" },
  { file: "peinture_dessin/peinture (111).jpg", title: "Oeuvre 015" },
  { file: "peinture_dessin/peinture (112).jpg", title: "Oeuvre 016" },
  { file: "peinture_dessin/peinture (113).jpg", title: "Oeuvre 017" },
  { file: "peinture_dessin/peinture (114).jpg", title: "Oeuvre 018" },
  { file: "peinture_dessin/peinture (115).jpg", title: "Oeuvre 019" },
  { file: "peinture_dessin/peinture (116).jpg", title: "Oeuvre 020" },
  { file: "peinture_dessin/peinture (117).jpg", title: "Oeuvre 021" },
  { file: "peinture_dessin/peinture (118).jpg", title: "Oeuvre 022" },
  { file: "peinture_dessin/peinture (119).jpg", title: "Oeuvre 023" },
  { file: "peinture_dessin/peinture (12).jpg", title: "Oeuvre 024" },
  { file: "peinture_dessin/peinture (120).jpg", title: "Oeuvre 025" },
  { file: "peinture_dessin/peinture (121).jpg", title: "Oeuvre 026" },
  { file: "peinture_dessin/peinture (122).jpg", title: "Oeuvre 027" },
  { file: "peinture_dessin/peinture (123).jpg", title: "Oeuvre 028" },
  { file: "peinture_dessin/peinture (124).jpg", title: "Oeuvre 029" },
  { file: "peinture_dessin/peinture (125).jpg", title: "Oeuvre 030" },
  { file: "peinture_dessin/peinture (126).jpg", title: "Oeuvre 031" },
  { file: "peinture_dessin/peinture (127).jpg", title: "Oeuvre 032" },
  { file: "peinture_dessin/peinture (128).jpg", title: "Oeuvre 033" },
  { file: "peinture_dessin/peinture (129).jpg", title: "Oeuvre 034" },
  { file: "peinture_dessin/peinture (13).jpg", title: "Oeuvre 035" },
  { file: "peinture_dessin/peinture (130).jpg", title: "Oeuvre 036" },
  { file: "peinture_dessin/peinture (131).jpg", title: "Oeuvre 037" },
  { file: "peinture_dessin/peinture (132).jpg", title: "Oeuvre 038" },
  { file: "peinture_dessin/peinture (133).jpg", title: "Oeuvre 039" },
  { file: "peinture_dessin/peinture (134).jpg", title: "Oeuvre 040" },
  { file: "peinture_dessin/peinture (135).jpg", title: "Oeuvre 041" },
  { file: "peinture_dessin/peinture (136).jpg", title: "Oeuvre 042" },
  { file: "peinture_dessin/peinture (137).jpg", title: "Oeuvre 043" },
  { file: "peinture_dessin/peinture (138).jpg", title: "Oeuvre 044" },
  { file: "peinture_dessin/peinture (139).jpg", title: "Oeuvre 045" },
  { file: "peinture_dessin/peinture (14).jpg", title: "Oeuvre 046" },
  { file: "peinture_dessin/peinture (140).jpg", title: "Oeuvre 047" },
  { file: "peinture_dessin/peinture (141).jpg", title: "Oeuvre 048" },
  { file: "peinture_dessin/peinture (142).jpg", title: "Oeuvre 049" },
  { file: "peinture_dessin/peinture (143).jpg", title: "Oeuvre 050" },
  { file: "peinture_dessin/peinture (144).jpg", title: "Oeuvre 051" },
  { file: "peinture_dessin/peinture (145).jpg", title: "Oeuvre 052" },
  { file: "peinture_dessin/peinture (146).jpg", title: "Oeuvre 053" },
  { file: "peinture_dessin/peinture (147).jpg", title: "Oeuvre 054" },
  { file: "peinture_dessin/peinture (148).jpg", title: "Oeuvre 055" },
  { file: "peinture_dessin/peinture (149).jpg", title: "Oeuvre 056" },
  { file: "peinture_dessin/peinture (15).jpg", title: "Oeuvre 057" },
  { file: "peinture_dessin/peinture (150).jpg", title: "Oeuvre 058" },
  { file: "peinture_dessin/peinture (151).jpg", title: "Oeuvre 059" },
  { file: "peinture_dessin/peinture (152).jpg", title: "Oeuvre 060" },
  { file: "peinture_dessin/peinture (153).jpg", title: "Oeuvre 061" },
  { file: "peinture_dessin/peinture (154).jpg", title: "Oeuvre 062" },
  { file: "peinture_dessin/peinture (155).jpg", title: "Oeuvre 063" },
  { file: "peinture_dessin/peinture (156).jpg", title: "Oeuvre 064" },
  { file: "peinture_dessin/peinture (157).jpg", title: "Oeuvre 065" },
  { file: "peinture_dessin/peinture (158).jpg", title: "Oeuvre 066" },
  { file: "peinture_dessin/peinture (159).jpg", title: "Oeuvre 067" },
  { file: "peinture_dessin/peinture (16).jpg", title: "Oeuvre 068" },
  { file: "peinture_dessin/peinture (160).jpg", title: "Oeuvre 069" },
  { file: "peinture_dessin/peinture (161).jpg", title: "Oeuvre 070" },
  { file: "peinture_dessin/peinture (162).jpg", title: "Oeuvre 071" },
  { file: "peinture_dessin/peinture (163).jpg", title: "Oeuvre 072" },
  { file: "peinture_dessin/peinture (164).jpg", title: "Oeuvre 073" },
  { file: "peinture_dessin/peinture (165).jpg", title: "Oeuvre 074" },
  { file: "peinture_dessin/peinture (166).jpg", title: "Oeuvre 075" },
  { file: "peinture_dessin/peinture (167).jpg", title: "Oeuvre 076" },
  { file: "peinture_dessin/peinture (168).jpg", title: "Oeuvre 077" },
  { file: "peinture_dessin/peinture (169).jpg", title: "Oeuvre 078" },
  { file: "peinture_dessin/peinture (17).jpg", title: "Oeuvre 079" },
  { file: "peinture_dessin/peinture (170).jpg", title: "Oeuvre 080" },
  { file: "peinture_dessin/peinture (171).jpg", title: "Oeuvre 081" },
  { file: "peinture_dessin/peinture (172).jpg", title: "Oeuvre 082" },
  { file: "peinture_dessin/peinture (173).jpg", title: "Oeuvre 083" },
  { file: "peinture_dessin/peinture (174).jpg", title: "Oeuvre 084" },
  { file: "peinture_dessin/peinture (175).jpg", title: "Oeuvre 085" },
  { file: "peinture_dessin/peinture (176).jpg", title: "Oeuvre 086" },
  { file: "peinture_dessin/peinture (177).jpg", title: "Oeuvre 087" },
  { file: "peinture_dessin/peinture (178).jpg", title: "Oeuvre 088" },
  { file: "peinture_dessin/peinture (179).jpg", title: "Oeuvre 089" },
  { file: "peinture_dessin/peinture (18).jpg", title: "Oeuvre 090" },
  { file: "peinture_dessin/peinture (180).jpg", title: "Oeuvre 091" },
  { file: "peinture_dessin/peinture (181).jpg", title: "Oeuvre 092" },
  { file: "peinture_dessin/peinture (182).jpg", title: "Oeuvre 093" },
  { file: "peinture_dessin/peinture (183).jpg", title: "Oeuvre 094" },
  { file: "peinture_dessin/peinture (184).jpg", title: "Oeuvre 095" },
  { file: "peinture_dessin/peinture (185).jpg", title: "Oeuvre 096" },
  { file: "peinture_dessin/peinture (186).jpg", title: "Oeuvre 097" },
  { file: "peinture_dessin/peinture (187).jpg", title: "Oeuvre 098" },
  { file: "peinture_dessin/peinture (188).jpg", title: "Oeuvre 099" },
  { file: "peinture_dessin/peinture (189).jpg", title: "Oeuvre 100" },
  { file: "peinture_dessin/peinture (19).jpg", title: "Oeuvre 101" },
  { file: "peinture_dessin/peinture (190).jpg", title: "Oeuvre 102" },
  { file: "peinture_dessin/peinture (191).jpg", title: "Oeuvre 103" },
  { file: "peinture_dessin/peinture (192).jpg", title: "Oeuvre 104" },
  { file: "peinture_dessin/peinture (193).jpg", title: "Oeuvre 105" },
  { file: "peinture_dessin/peinture (194).jpg", title: "Oeuvre 106" },
  { file: "peinture_dessin/peinture (195).jpg", title: "Oeuvre 107" },
  { file: "peinture_dessin/peinture (196).jpg", title: "Oeuvre 108" },
  { file: "peinture_dessin/peinture (197).jpg", title: "Oeuvre 109" },
  { file: "peinture_dessin/peinture (198).jpg", title: "Oeuvre 110" },
  { file: "peinture_dessin/peinture (199).jpg", title: "Oeuvre 111" },
  { file: "peinture_dessin/peinture (2).jpg", title: "Oeuvre 112" },
  { file: "peinture_dessin/peinture (20).jpg", title: "Oeuvre 113" },
  { file: "peinture_dessin/peinture (200).jpg", title: "Oeuvre 114" },
  { file: "peinture_dessin/peinture (201).jpg", title: "Oeuvre 115" },
  { file: "peinture_dessin/peinture (202).jpg", title: "Oeuvre 116" },
  { file: "peinture_dessin/peinture (203).jpg", title: "Oeuvre 117" },
  { file: "peinture_dessin/peinture (204).jpg", title: "Oeuvre 118" },
  { file: "peinture_dessin/peinture (205).jpg", title: "Oeuvre 119" },
  { file: "peinture_dessin/peinture (206).jpg", title: "Oeuvre 120" },
  { file: "peinture_dessin/peinture (207).jpg", title: "Oeuvre 121" },
  { file: "peinture_dessin/peinture (208).jpg", title: "Oeuvre 122" },
  { file: "peinture_dessin/peinture (209).jpg", title: "Oeuvre 123" },
  { file: "peinture_dessin/peinture (21).jpg", title: "Oeuvre 124" },
  { file: "peinture_dessin/peinture (210).jpg", title: "Oeuvre 125" },
  { file: "peinture_dessin/peinture (211).jpg", title: "Oeuvre 126" },
  { file: "peinture_dessin/peinture (212).jpg", title: "Oeuvre 127" },
  { file: "peinture_dessin/peinture (213).jpg", title: "Oeuvre 128" },
  { file: "peinture_dessin/peinture (214).jpg", title: "Oeuvre 129" },
  { file: "peinture_dessin/peinture (215).jpg", title: "Oeuvre 130" },
  { file: "peinture_dessin/peinture (216).jpg", title: "Oeuvre 131" },
  { file: "peinture_dessin/peinture (217).jpg", title: "Oeuvre 132" },
  { file: "peinture_dessin/peinture (218).jpg", title: "Oeuvre 133" },
  { file: "peinture_dessin/peinture (219).jpg", title: "Oeuvre 134" },
  { file: "peinture_dessin/peinture (22).jpg", title: "Oeuvre 135" },
  { file: "peinture_dessin/peinture (220).jpg", title: "Oeuvre 136" },
  { file: "peinture_dessin/peinture (221).jpg", title: "Oeuvre 137" },
  { file: "peinture_dessin/peinture (222).jpg", title: "Oeuvre 138" },
  { file: "peinture_dessin/peinture (223).jpg", title: "Oeuvre 139" },
  { file: "peinture_dessin/peinture (224).jpg", title: "Oeuvre 140" },
  { file: "peinture_dessin/peinture (225).jpg", title: "Oeuvre 141" },
  { file: "peinture_dessin/peinture (226).jpg", title: "Oeuvre 142" },
  { file: "peinture_dessin/peinture (227).jpg", title: "Oeuvre 143" },
  { file: "peinture_dessin/peinture (228).jpg", title: "Oeuvre 144" },
  { file: "peinture_dessin/peinture (229).jpg", title: "Oeuvre 145" },
  { file: "peinture_dessin/peinture (23).jpg", title: "Oeuvre 146" },
  { file: "peinture_dessin/peinture (230).jpg", title: "Oeuvre 147" },
  { file: "peinture_dessin/peinture (231).jpg", title: "Oeuvre 148" },
  { file: "peinture_dessin/peinture (232).jpg", title: "Oeuvre 149" },
  { file: "peinture_dessin/peinture (233).jpg", title: "Oeuvre 150" },
  { file: "peinture_dessin/peinture (234).jpg", title: "Oeuvre 151" },
  { file: "peinture_dessin/peinture (235).jpg", title: "Oeuvre 152" },
  { file: "peinture_dessin/peinture (236).jpg", title: "Oeuvre 153" },
  { file: "peinture_dessin/peinture (237).jpg", title: "Oeuvre 154" },
  { file: "peinture_dessin/peinture (238).jpg", title: "Oeuvre 155" },
  { file: "peinture_dessin/peinture (239).jpg", title: "Oeuvre 156" },
  { file: "peinture_dessin/peinture (24).jpg", title: "Oeuvre 157" },
  { file: "peinture_dessin/peinture (240).jpg", title: "Oeuvre 158" },
  { file: "peinture_dessin/peinture (241).jpg", title: "Oeuvre 159" },
  { file: "peinture_dessin/peinture (242).jpg", title: "Oeuvre 160" },
  { file: "peinture_dessin/peinture (243).jpg", title: "Oeuvre 161" },
  { file: "peinture_dessin/peinture (244).jpg", title: "Oeuvre 162" },
  { file: "peinture_dessin/peinture (245).jpg", title: "Oeuvre 163" },
  { file: "peinture_dessin/peinture (246).jpg", title: "Oeuvre 164" },
  { file: "peinture_dessin/peinture (247).jpg", title: "Oeuvre 165" },
  { file: "peinture_dessin/peinture (248).jpg", title: "Oeuvre 166" },
  { file: "peinture_dessin/peinture (249).jpg", title: "Oeuvre 167" },
  { file: "peinture_dessin/peinture (25).jpg", title: "Oeuvre 168" },
  { file: "peinture_dessin/peinture (250).jpg", title: "Oeuvre 169" },
  { file: "peinture_dessin/peinture (251).jpg", title: "Oeuvre 170" },
  { file: "peinture_dessin/peinture (252).jpg", title: "Oeuvre 171" },
  { file: "peinture_dessin/peinture (253).jpg", title: "Oeuvre 172" },
  { file: "peinture_dessin/peinture (254).jpg", title: "Oeuvre 173" },
  { file: "peinture_dessin/peinture (255).jpg", title: "Oeuvre 174" },
  { file: "peinture_dessin/peinture (256).jpg", title: "Oeuvre 175" },
  { file: "peinture_dessin/peinture (257).jpg", title: "Oeuvre 176" },
  { file: "peinture_dessin/peinture (258).jpg", title: "Oeuvre 177" },
  { file: "peinture_dessin/peinture (259).jpg", title: "Oeuvre 178" },
  { file: "peinture_dessin/peinture (26).jpg", title: "Oeuvre 179" },
  { file: "peinture_dessin/peinture (260).jpg", title: "Oeuvre 180" },
  { file: "peinture_dessin/peinture (261).jpg", title: "Oeuvre 181" },
  { file: "peinture_dessin/peinture (262).jpg", title: "Oeuvre 182" },
  { file: "peinture_dessin/peinture (263).jpg", title: "Oeuvre 183" },
  { file: "peinture_dessin/peinture (264).jpg", title: "Oeuvre 184" },
  { file: "peinture_dessin/peinture (27).jpg", title: "Oeuvre 185" },
  { file: "peinture_dessin/peinture (28).jpg", title: "Oeuvre 186" },
  { file: "peinture_dessin/peinture (29).jpg", title: "Oeuvre 187" },
  { file: "peinture_dessin/peinture (3).jpg", title: "Oeuvre 188" },
  { file: "peinture_dessin/peinture (30).jpg", title: "Oeuvre 189" },
  { file: "peinture_dessin/peinture (31).jpg", title: "Oeuvre 190" },
  { file: "peinture_dessin/peinture (32).jpg", title: "Oeuvre 191" },
  { file: "peinture_dessin/peinture (33).jpg", title: "Oeuvre 192" },
  { file: "peinture_dessin/peinture (34).jpg", title: "Oeuvre 193" },
  { file: "peinture_dessin/peinture (35).jpg", title: "Oeuvre 194" },
  { file: "peinture_dessin/peinture (36).jpg", title: "Oeuvre 195" },
  { file: "peinture_dessin/peinture (37).jpg", title: "Oeuvre 196" },
  { file: "peinture_dessin/peinture (38).jpg", title: "Oeuvre 197" },
  { file: "peinture_dessin/peinture (39).jpg", title: "Oeuvre 198" },
  { file: "peinture_dessin/peinture (4).jpg", title: "Oeuvre 199" },
  { file: "peinture_dessin/peinture (40).jpg", title: "Oeuvre 200" },
  { file: "peinture_dessin/peinture (41).jpg", title: "Oeuvre 201" },
  { file: "peinture_dessin/peinture (42).jpg", title: "Oeuvre 202" },
  { file: "peinture_dessin/peinture (43).jpg", title: "Oeuvre 203" },
  { file: "peinture_dessin/peinture (44).jpg", title: "Oeuvre 204" },
  { file: "peinture_dessin/peinture (45).jpg", title: "Oeuvre 205" },
  { file: "peinture_dessin/peinture (46).jpg", title: "Oeuvre 206" },
  { file: "peinture_dessin/peinture (47).jpg", title: "Oeuvre 207" },
  { file: "peinture_dessin/peinture (48).jpg", title: "Oeuvre 208" },
  { file: "peinture_dessin/peinture (49).jpg", title: "Oeuvre 209" },
  { file: "peinture_dessin/peinture (5).jpg", title: "Oeuvre 210" },
  { file: "peinture_dessin/peinture (50).jpg", title: "Oeuvre 211" },
  { file: "peinture_dessin/peinture (51).jpg", title: "Oeuvre 212" },
  { file: "peinture_dessin/peinture (52).jpg", title: "Oeuvre 213" },
  { file: "peinture_dessin/peinture (53).jpg", title: "Oeuvre 214" },
  { file: "peinture_dessin/peinture (54).jpg", title: "Oeuvre 215" },
  { file: "peinture_dessin/peinture (55).jpg", title: "Oeuvre 216" },
  { file: "peinture_dessin/peinture (56).jpg", title: "Oeuvre 217" },
  { file: "peinture_dessin/peinture (57).jpg", title: "Oeuvre 218" },
  { file: "peinture_dessin/peinture (58).jpg", title: "Oeuvre 219" },
  { file: "peinture_dessin/peinture (59).jpg", title: "Oeuvre 220" },
  { file: "peinture_dessin/peinture (6).jpg", title: "Oeuvre 221" },
  { file: "peinture_dessin/peinture (60).jpg", title: "Oeuvre 222" },
  { file: "peinture_dessin/peinture (61).jpg", title: "Oeuvre 223" },
  { file: "peinture_dessin/peinture (62).jpg", title: "Oeuvre 224" },
  { file: "peinture_dessin/peinture (63).jpg", title: "Oeuvre 225" },
  { file: "peinture_dessin/peinture (64).jpg", title: "Oeuvre 226" },
  { file: "peinture_dessin/peinture (65).jpg", title: "Oeuvre 227" },
  { file: "peinture_dessin/peinture (66).jpg", title: "Oeuvre 228" },
  { file: "peinture_dessin/peinture (67).jpg", title: "Oeuvre 229" },
  { file: "peinture_dessin/peinture (68).jpg", title: "Oeuvre 230" },
  { file: "peinture_dessin/peinture (69).jpg", title: "Oeuvre 231" },
  { file: "peinture_dessin/peinture (7).jpg", title: "Oeuvre 232" },
  { file: "peinture_dessin/peinture (70).jpg", title: "Oeuvre 233" },
  { file: "peinture_dessin/peinture (71).jpg", title: "Oeuvre 234" },
  { file: "peinture_dessin/peinture (72).jpg", title: "Oeuvre 235" },
  { file: "peinture_dessin/peinture (73).jpg", title: "Oeuvre 236" },
  { file: "peinture_dessin/peinture (74).jpg", title: "Oeuvre 237" },
  { file: "peinture_dessin/peinture (75).jpg", title: "Oeuvre 238" },
  { file: "peinture_dessin/peinture (76).jpg", title: "Oeuvre 239" },
  { file: "peinture_dessin/peinture (77).jpg", title: "Oeuvre 240" },
  { file: "peinture_dessin/peinture (78).jpg", title: "Oeuvre 241" },
  { file: "peinture_dessin/peinture (79).jpg", title: "Oeuvre 242" },
  { file: "peinture_dessin/peinture (8).jpg", title: "Oeuvre 243" },
  { file: "peinture_dessin/peinture (80).jpg", title: "Oeuvre 244" },
  { file: "peinture_dessin/peinture (81).jpg", title: "Oeuvre 245" },
  { file: "peinture_dessin/peinture (82).jpg", title: "Oeuvre 246" },
  { file: "peinture_dessin/peinture (83).jpg", title: "Oeuvre 247" },
  { file: "peinture_dessin/peinture (84).jpg", title: "Oeuvre 248" },
  { file: "peinture_dessin/peinture (85).jpg", title: "Oeuvre 249" },
  { file: "peinture_dessin/peinture (86).jpg", title: "Oeuvre 250" },
  { file: "peinture_dessin/peinture (87).jpg", title: "Oeuvre 251" },
  { file: "peinture_dessin/peinture (88).jpg", title: "Oeuvre 252" },
  { file: "peinture_dessin/peinture (89).jpg", title: "Oeuvre 253" },
  { file: "peinture_dessin/peinture (9).jpg", title: "Oeuvre 254" },
  { file: "peinture_dessin/peinture (90).jpg", title: "Oeuvre 255" },
  { file: "peinture_dessin/peinture (91).jpg", title: "Oeuvre 256" },
  { file: "peinture_dessin/peinture (92).jpg", title: "Oeuvre 257" },
  { file: "peinture_dessin/peinture (93).jpg", title: "Oeuvre 258" },
  { file: "peinture_dessin/peinture (94).jpg", title: "Oeuvre 259" },
  { file: "peinture_dessin/peinture (95).jpg", title: "Oeuvre 260" },
  { file: "peinture_dessin/peinture (96).jpg", title: "Oeuvre 261" },
  { file: "peinture_dessin/peinture (97).jpg", title: "Oeuvre 262" },
  { file: "peinture_dessin/peinture (98).jpg", title: "Oeuvre 263" },
  { file: "peinture_dessin/peinture (99).jpg", title: "Oeuvre 264" }
];

const mainImage = document.getElementById("mainImage");
const captionTitle = document.getElementById("captionTitle");
const captionMeta = document.getElementById("captionMeta");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const randomBtn = document.getElementById("randomBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const speedRange = document.getElementById("speedRange");
const speedValue = document.getElementById("speedValue");
const thumbs = document.getElementById("thumbs");
const loadMoreThumbsBtn = document.getElementById("loadMoreThumbsBtn");
const thumbsInfo = document.getElementById("thumbsInfo");

let current = 0;
let isPlaying = true;
let intervalId = null;
let delaySeconds = Number(speedRange.value);
const THUMB_BATCH_SIZE = window.innerWidth <= 760 ? 24 : 48;
let renderedThumbs = 0;
const thumbButtons = [];

function toSrc(file) {
  return encodeURI(file);
}

function toThumbSrc(file) {
  const thumbFile = file.replace(/^peinture_dessin\//, "thumbs/").replace(/\.jpg$/i, ".webp");
  return encodeURI(thumbFile);
}

function renderImage(index) {
  const work = artworks[index];
  mainImage.src = toSrc(work.file);
  mainImage.alt = work.title;
  mainImage.decoding = "async";
  mainImage.fetchPriority = "high";
  captionTitle.textContent = `${work.title}`;
  captionMeta.textContent = `${index + 1} / ${artworks.length}`;

  ensureThumbVisible(index);
  updateActiveThumb();
  preloadNeighbors(index);
}

function nextImage() {
  current = (current + 1) % artworks.length;
  renderImage(current);
}

function prevImage() {
  current = (current - 1 + artworks.length) % artworks.length;
  renderImage(current);
}

function goTo(index) {
  current = index;
  renderImage(current);
}

function preloadNeighbors(index) {
  const next = artworks[(index + 1) % artworks.length];
  const prev = artworks[(index - 1 + artworks.length) % artworks.length];

  [next, prev].forEach((item) => {
    const image = new Image();
    image.src = toSrc(item.file);
    image.decoding = "async";
  });
}

function randomImage() {
  if (artworks.length < 2) {
    return;
  }

  let next = current;
  while (next === current) {
    next = Math.floor(Math.random() * artworks.length);
  }
  goTo(next);
}

function clearAutoPlay() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function startAutoPlay() {
  clearAutoPlay();
  if (isPlaying) {
    intervalId = setInterval(nextImage, delaySeconds * 1000);
  }
}

function togglePlay() {
  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? "Pause" : "Lecture";
  startAutoPlay();
}

function updateSpeed() {
  delaySeconds = Number(speedRange.value);
  speedValue.textContent = `${delaySeconds}s`;
  startAutoPlay();
}

function renderThumbBatch() {
  const fragment = document.createDocumentFragment();
  const end = Math.min(renderedThumbs + THUMB_BATCH_SIZE, artworks.length);

  for (let index = renderedThumbs; index < end; index += 1) {
    const work = artworks[index];
    const btn = document.createElement("button");
    btn.className = "thumb";
    btn.type = "button";
    btn.setAttribute("aria-label", `Afficher ${work.title}`);

    const img = document.createElement("img");
    img.src = toThumbSrc(work.file);
    img.alt = work.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.fetchPriority = "low";

    btn.appendChild(img);
    btn.addEventListener("click", () => goTo(index));
    thumbButtons.push(btn);
    fragment.appendChild(btn);
  }

  renderedThumbs = end;
  thumbs.appendChild(fragment);
  updateThumbsUI();
}

function ensureThumbVisible(index) {
  while (renderedThumbs <= index && renderedThumbs < artworks.length) {
    renderThumbBatch();
  }
}

function updateThumbsUI() {
  thumbsInfo.textContent = `Miniatures chargees: ${renderedThumbs} / ${artworks.length}`;

  if (renderedThumbs >= artworks.length) {
    loadMoreThumbsBtn.disabled = true;
    loadMoreThumbsBtn.textContent = "Tout est charge";
  }
}

function updateActiveThumb() {
  thumbButtons.forEach((node, index) => {
    node.classList.toggle("active", index === current && index < renderedThumbs);
  });
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
    return;
  }
  document.exitFullscreen?.();
}

prevBtn.addEventListener("click", prevImage);
nextBtn.addEventListener("click", nextImage);
playPauseBtn.addEventListener("click", togglePlay);
randomBtn.addEventListener("click", randomImage);
fullscreenBtn.addEventListener("click", toggleFullScreen);
speedRange.addEventListener("input", updateSpeed);
loadMoreThumbsBtn.addEventListener("click", renderThumbBatch);

window.addEventListener("keydown", (event) => {
  switch (event.key) {
    case "ArrowRight":
      nextImage();
      break;
    case "ArrowLeft":
      prevImage();
      break;
    case " ":
      event.preventDefault();
      togglePlay();
      break;
    case "f":
    case "F":
      toggleFullScreen();
      break;
    case "Home":
      goTo(0);
      break;
    case "End":
      goTo(artworks.length - 1);
      break;
    default:
      break;
  }
});

// Navigation tactile par glissement (swipe) sur l'image principale
let swipeStartX = 0;
let swipeStartY = 0;
mainImage.addEventListener("touchstart", (e) => {
  if (!e.touches.length) return;
  swipeStartX = e.touches[0].clientX;
  swipeStartY = e.touches[0].clientY;
}, { passive: true });
mainImage.addEventListener("touchend", (e) => {
  if (!e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - swipeStartX;
  const dy = e.changedTouches[0].clientY - swipeStartY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) nextImage();
    else prevImage();
  }
}, { passive: true });

// Pause le diaporama quand l'onglet passe en arrière-plan (économie de données/batterie mobile)
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearAutoPlay();
  else startAutoPlay();
});

renderThumbBatch();
renderImage(current);
startAutoPlay();




