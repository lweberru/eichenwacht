"""VSCO CE 44030090 · shared source map for the game bank and H02."""


def register(record):
    # The source libraries use different octave numbering. Use concert MIDI notes.
    record("harp", "Strings/Harp/KSHarp_@_mf", 2.4,
           {"A2":45,"C3":48,"E3":52,"G3":55,"B3":59,"D4":62,"F4":65,"A4":69,"C5":72,"E5":76})
    cello = {"C1":36,"E1":40,"G1":43,"B1":47,"D2":50,"F2":53,"A2":57,"C3":60,"E3":64}
    record("cello", "Strings/Cello Section/susvib/susvib_@_v1_1", 4, cello)
    record("bass", "Strings/Solo Contrabass/SusNV/BKCtbss_SusNV_@_v1_rr1", 4,
           {"E0":28,"G0":31,"A#0":34,"C1":36})
    record("strings", "Strings/Violin Section/susVib/VlnEns_susVib_@_v1", 4,
           {"G2":55,"B2":59,"D3":62,"F#3":66,"A3":69,"C4":72,"E4":76,"G4":79})
    record("pizz", "Strings/Viola Section/pizz/ViolaEns_pizz_@_v2_rr1", 1,
           {"C2":48,"G2":55,"B2":59,"D3":62,"F3":65,"A3":69,"C4":72})
    record("spic", "Strings/Cello Section/spic/spic_@_v2_RR1", 0.8, cello)
    record("fiddle", "Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_@_p", 3.2,
           {"C4":60,"E4":64,"G4":67,"A4":69,"C5":72,"E5":76,"G5":79})
    record("flute", "Woodwinds/Flute/susvib/LDFlute_susvib_@_v1_1", 3.6,
           {"C3":60,"E3":64,"A3":69,"C4":72,"E4":76,"A4":81})
    record("reed", "Woodwinds/Clarinet/susLong/DCClar_susLong_@_v2_rr1_sum", 3.6,
           {"F2":53,"A#2":58,"D3":62,"F3":65,"A#3":70,"D4":74,"F4":77})
    record("horn", "Brass/F Horn/sus/MOHorn_sus_@_v2_1", 3.6,
           {"G1":43,"A#1":46,"D2":50,"F2":53,"A2":57,"C3":60})
    record("horn", "Brass/F Horn/sus/MOHorn_sus_@_v1_1", 3.6, {"D4":74})
    record("bell", "Percussion/Glock/glock_medium_@", 2, {"G4":79.1,"C5":84.1,"G5":91.1})
    record("timp", "Percussion/Timpani/Timpani@_Hit_v3_rr1_Sum", 1.8, {"1":41.5,"3":49.5,"5":54.6})
    for voice, name, seconds in [
        ("kick", "BDrumNewhit_v5_rr1_Sum", 1.8),
        ("snare", "Snare2-HitSN_v5_rr1_Sum", .7),
        ("tamb", "Tamb1-Hit_v1_rr1_Sum", .6),
        ("cymbal", "cymbal-crash1_mp_rr1", 2.8),
        ("frame", "Conga-HitN_v2_rr1_Sum", .5),
        ("gong", "gongHit_p", 3.8),
    ]:
        record(voice, "Percussion/" + name, seconds, {"":60})
