/* Rolu "Get started" questionnaires (14 Dec 2026). Nothing is saved or sent yet: the last screen says so.
   The questions below are written by Claude as a first draft (standard telehealth screening topics), NOT copied from any other site.
   They must be reviewed and approved by the prescribing providers before they are used with real patients.
   Question types: one (single choice, moves on by itself), many (multi choice; an option with x:1 clears the others),
   state, dob, hw (height + weight), text, contact. "if" shows a question only when an earlier answer matches. */
const STATES="Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming".split(",");
const NONE={t:"None of these",x:1};
const COMMON_END=[
 {id:"meds",type:"text",q:"Which medicines and supplements do you take?",h:"Include prescriptions, over-the-counter medicines and vitamins. Write “none” if you take nothing.",ph:"For example: lisinopril 10 mg, vitamin D"},
 {id:"allergy",type:"text",q:"Do you have any allergies to medicines?",h:"Write “none” if you have no known allergies.",ph:"For example: penicillin"},
 {id:"contact",type:"contact",q:"How can we reach you?"}
];
const FLOWS={
 wl:{tag:"weight loss",name:"Weight loss",img:"/glass/assets/wl-her-yellow-sky-1.webp",pos:"50% 30%",
  intro:{q:"Let’s see if weight loss treatment is right for you.",h:"A few questions about your health and your goals. It takes about five minutes."},
  qs:[
   {id:"goal",type:"one",q:"How much weight would you like to lose?",o:["1 to 20 lb","21 to 50 lb","More than 50 lb","I’m not sure yet"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"sex",type:"one",q:"What sex were you assigned at birth?",h:"This helps your provider prescribe safely.",o:["Female","Male"]},
   {id:"hw",type:"hw",q:"What are your height and weight?",h:"Your provider uses these to work out your body mass index (BMI)."},
   {id:"goalw",type:"text",q:"What weight would you like to reach?",ph:"In pounds",short:1},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",if:{sex:"Female"},o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Type 2 diabetes","Prediabetes","High blood pressure","High cholesterol","Sleep apnea","Polycystic ovary syndrome (PCOS)","Fatty liver disease",NONE]},
   {id:"safety",type:"many",q:"Do any of these apply to you or your close family?",h:"Choose all that apply. These matter for GLP-1 medicines.",o:["Medullary thyroid cancer (you or a close relative)","Multiple endocrine neoplasia type 2 (MEN 2)","Pancreatitis","Gallbladder disease or gallstones","Type 1 diabetes","Diabetic eye disease (retinopathy)","Kidney disease","Slow stomach emptying (gastroparesis)","An eating disorder, now or in the past",NONE]},
   {id:"glp",type:"one",q:"Have you taken a GLP-1 medicine before?",h:"For example semaglutide or tirzepatide.",o:["No, never","Yes, I take one now","Yes, in the past"]},
   {id:"glpd",type:"text",q:"Which medicine and dose, and when was your last dose?",if:{glp:["Yes, I take one now","Yes, in the past"]},ph:"For example: semaglutide 0.5 mg weekly, last dose two weeks ago"},
   {id:"dm",type:"one",q:"Do you take insulin or another medicine for diabetes?",o:["No","Yes"]},
   {id:"surg",type:"one",q:"Have you had weight loss surgery?",o:["No","Yes"]},
   {id:"form",type:"one",q:"How would you prefer to take your treatment?",h:"Your provider makes the final decision.",o:["A weekly injection","A daily tablet","No preference"]}
  ].concat(COMMON_END)},
 sexm:{tag:"better sex · for him",name:"Better sex · him",img:"/glass/assets/life-him-pill-blue-1.webp",pos:"50% 40%",
  intro:{q:"Let’s find the right treatment for you.",h:"A few private questions about your health. It takes about five minutes."},
  qs:[
   {id:"help",type:"many",q:"What would you like help with?",h:"Choose all that apply.",o:["Getting an erection","Keeping an erection","Lasting longer","More energy and drive"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"often",type:"one",q:"How often do you have difficulty with erections?",o:["Every time","Most of the time","Sometimes","Rarely"]},
   {id:"long",type:"one",q:"How long has this been going on?",o:["Less than 3 months","3 to 12 months","1 to 5 years","More than 5 years"]},
   {id:"start",type:"one",q:"Did it begin suddenly or gradually?",o:["Suddenly","Gradually","I’m not sure"]},
   {id:"am",type:"one",q:"Do you wake up with erections?",o:["Often","Sometimes","Rarely or never"]},
   {id:"tried",type:"one",q:"Have you taken a medicine for erections before?",h:"For example sildenafil (Viagra®) or tadalafil (Cialis®).",o:["No, never","Yes, and it worked well","Yes, but it did not work well","Yes, but I had side effects"]},
   {id:"nitr",type:"one",q:"Do you use nitrates or “poppers”?",h:"Nitrates include nitroglycerin and isosorbide, often prescribed for chest pain. Taking them with erection medicines can cause a dangerous drop in blood pressure.",o:["No","Yes","I’m not sure"]},
   {id:"heart",type:"many",q:"Do any of these apply to you?",h:"Choose all that apply.",o:["A heart attack, stroke or serious irregular heartbeat in the last 6 months","Chest pain during sex or exercise","A doctor has told me to avoid sex or hard exercise","Heart failure","Fainting or severe dizziness",NONE]},
   {id:"bp",type:"one",q:"What is your blood pressure usually like?",h:"If you have measured it in the last 6 months.",o:["Normal","High, and treated with medicine","High, and not treated","Low","I don’t know"]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Diabetes","High cholesterol","Kidney disease","Liver disease","A curved or painful erection (Peyronie’s disease)","Sickle cell disease or another blood condition","An erection that lasted more than 4 hours","Sudden loss of vision or hearing","Retinitis pigmentosa",NONE]},
   {id:"pref",type:"one",q:"How would you prefer to take your treatment?",h:"Your provider makes the final decision.",o:["When I need it","Every day, so I’m always ready","No preference"]}
  ].concat(COMMON_END)},
 sexw:{tag:"better sex · for her",name:"Better sex · her",img:"/glass/assets/life-her-red-towel-1.webp",pos:"50% 25%",
  intro:{q:"Let’s see if Rolu Desire™ is right for you.",h:"A few private questions about your health. It takes about five minutes."},
  qs:[
   {id:"help",type:"many",q:"What would you like help with?",h:"Choose all that apply.",o:["Wanting sex more often","Becoming aroused","Enjoying sex more","Something else"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"long",type:"one",q:"How long has this been going on?",o:["Less than 3 months","3 to 12 months","1 to 5 years","More than 5 years"]},
   {id:"change",type:"one",q:"Is this a change from how you used to feel?",o:["Yes, it used to be different","No, it has always been this way","I’m not sure"]},
   {id:"bother",type:"one",q:"How much does it bother you?",o:["A lot","Somewhat","A little","Not at all"]},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"meno",type:"one",q:"Where are you with menopause?",o:["I still have regular periods","My periods have become irregular","I have gone through menopause","I’m not sure"]},
   {id:"nitr",type:"one",q:"Do you use nitrates or “poppers”?",h:"Nitrates include nitroglycerin and isosorbide, often prescribed for chest pain.",o:["No","Yes","I’m not sure"]},
   {id:"heart",type:"many",q:"Do any of these apply to you?",h:"Choose all that apply.",o:["A heart attack or stroke in the last 6 months","Chest pain during sex or exercise","High blood pressure that is not treated","Low blood pressure","Fainting or severe dizziness",NONE]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Depression or anxiety","Diabetes","Kidney disease","Liver disease","Pain during sex","A thyroid condition",NONE]},
   {id:"alc",type:"one",q:"How often do you drink alcohol?",o:["Never","A few times a month","A few times a week","Every day"]}
  ].concat(COMMON_END)},
 hairm:{tag:"hair regrowth · for him",name:"Hair · him",img:"/glass/assets/life-him-pill-green-1.webp",pos:"50% 40%",
  intro:{q:"Let’s find the right hair treatment for you.",h:"A few questions about your hair and your health. It takes about five minutes."},
  qs:[
   {id:"where",type:"many",q:"Where are you losing hair?",h:"Choose all that apply.",o:["At the hairline","At the crown","Thinning all over","In patches"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"long",type:"one",q:"When did you first notice it?",o:["In the last 6 months","6 to 12 months ago","1 to 5 years ago","More than 5 years ago"]},
   {id:"fast",type:"one",q:"How quickly is it changing?",o:["Slowly, over years","Steadily, over months","Suddenly, over weeks"]},
   {id:"fam",type:"one",q:"Does hair loss run in your family?",o:["Yes","No","I’m not sure"]},
   {id:"scalp",type:"many",q:"Have you noticed any of these on your scalp?",h:"Choose all that apply.",o:["Itching or burning","Flaking or redness","Pain or sores","Round, smooth bald patches",NONE]},
   {id:"tried",type:"many",q:"What have you tried so far?",h:"Choose all that apply.",o:["Minoxidil on the scalp (Rogaine®)","Minoxidil tablets","Finasteride","Shampoos or supplements",{t:"Nothing yet",x:1}]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Prostate cancer","Liver disease","Depression","A heart condition","Low blood pressure, or fainting","Kidney disease","Breast lumps or breast pain",NONE]},
   {id:"partner",type:"one",q:"Is your partner pregnant or trying to become pregnant?",h:"Some hair medicines should not be handled during pregnancy.",o:["No","Yes","Does not apply to me"]}
  ].concat(COMMON_END)},
 hairw:{tag:"hair regrowth · for her",name:"Hair · her",img:"/glass/assets/hair-her-braids-film-1-poster.jpg",pos:"50% 30%",
  intro:{q:"Let’s find the right hair treatment for you.",h:"A few questions about your hair and your health. It takes about five minutes."},
  qs:[
   {id:"where",type:"many",q:"Where are you losing hair?",h:"Choose all that apply.",o:["A wider part","Thinning at the temples or hairline","Thinning all over","In patches","More shedding than usual"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"long",type:"one",q:"When did you first notice it?",o:["In the last 6 months","6 to 12 months ago","1 to 5 years ago","More than 5 years ago"]},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"life",type:"many",q:"In the last year, have you had any of these?",h:"Choose all that apply. They can cause temporary shedding.",o:["Given birth","A serious illness or surgery","A period of major stress","Lost a lot of weight quickly","Started or stopped birth control",NONE]},
   {id:"fam",type:"one",q:"Does hair loss run in your family?",o:["Yes","No","I’m not sure"]},
   {id:"scalp",type:"many",q:"Have you noticed any of these on your scalp?",h:"Choose all that apply.",o:["Itching or burning","Flaking or redness","Pain or sores","Round, smooth bald patches",NONE]},
   {id:"tried",type:"many",q:"What have you tried so far?",h:"Choose all that apply.",o:["Minoxidil on the scalp (Rogaine®)","Minoxidil tablets","Spironolactone","Shampoos or supplements",{t:"Nothing yet",x:1}]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["A thyroid condition","Low iron or anemia","Polycystic ovary syndrome (PCOS)","A heart condition","Low blood pressure, or fainting","Kidney disease",NONE]}
  ].concat(COMMON_END)}
 ,
 /* 22 Dec 2026: three questionnaires for the new categories. Same status as the ones above: a first draft written by Claude (standard screening topics),
    to be reviewed and approved by the prescribing providers before use with real patients. */
 pep:{tag:"peptides & longevity",name:"Peptides & longevity",img:"/glass/assets/pep-athlete-tall-1.webp",pos:"50% 30%",
  intro:{q:"Let’s see which treatment fits your goals.",h:"A few questions about your health and what you want to improve. It takes about five minutes."},
  qs:[
   {id:"goal",type:"many",q:"What would you like to improve?",h:"Choose all that apply.",o:["Energy and stamina","Recovery from training or injury","Healthy aging","Sleep","Focus and mental clarity","Gut comfort"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"sex",type:"one",q:"What sex were you assigned at birth?",h:"This helps your provider prescribe safely.",o:["Female","Male"]},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",if:{sex:"Female"},o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Cancer, now or in the past","Heart disease","High blood pressure","Diabetes","Kidney disease","Liver disease","A thyroid condition","An autoimmune condition",NONE]},
   {id:"before",type:"one",q:"Have you used peptide or NAD+ treatments before?",o:["No, never","Yes, I use one now","Yes, in the past"]},
   {id:"befored",type:"text",q:"Which treatment and dose, and how did it go?",if:{before:["Yes, I use one now","Yes, in the past"]},ph:"For example: sermorelin nightly for three months"},
   {id:"labs",type:"one",q:"Have you had blood work in the last 12 months?",h:"Your provider may ask to see recent results.",o:["Yes","No","I’m not sure"]},
   {id:"form",type:"one",q:"How would you prefer to take your treatment?",h:"Your provider makes the final decision.",o:["An injection I give myself","A tablet or capsule","A nasal spray","No preference"]}
  ].concat(COMMON_END)},
 skin:{tag:"skin & anti-aging",name:"Skin & anti-aging",img:"/glass/assets/skin-cream-2.webp",pos:"60% 30%",
  intro:{q:"Let’s find the right treatment for your skin.",h:"A few questions about your skin and your health. It takes about five minutes."},
  qs:[
   {id:"help",type:"many",q:"What would you like help with?",h:"Choose all that apply.",o:["Fine lines and wrinkles","Dark patches (melasma)","Redness or rosacea","Acne","Nail fungus"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"sex",type:"one",q:"What sex were you assigned at birth?",h:"This helps your provider prescribe safely.",o:["Female","Male"]},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",h:"Some skin medicines are not safe in pregnancy.",if:{sex:"Female"},o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"type",type:"one",q:"How would you describe your skin?",o:["Dry","Oily","Combination","Sensitive","I’m not sure"]},
   {id:"long",type:"one",q:"How long has this been going on?",o:["Less than 3 months","3 to 12 months","1 to 5 years","More than 5 years"]},
   {id:"tried",type:"many",q:"What have you tried so far?",h:"Choose all that apply.",o:["Retinol or tretinoin","Hydroquinone","Azelaic acid","Antibiotic creams or tablets","Isotretinoin","Antifungal treatments",{t:"Nothing yet",x:1}]},
   {id:"react",type:"one",q:"Has your skin ever reacted badly to a product or medicine?",o:["No","Yes"]},
   {id:"reactd",type:"text",q:"What was it, and what happened?",if:{react:"Yes"},ph:"For example: tretinoin, peeling and redness"},
   {id:"cond",type:"many",q:"Has a doctor ever told you that you have any of these?",h:"Choose all that apply.",o:["Eczema","Psoriasis","Skin cancer, now or in the past","Liver disease","An autoimmune condition",NONE]},
   {id:"sun",type:"one",q:"Do you use sunscreen most days?",o:["Yes","Sometimes","No"]}
  ].concat(COMMON_END)},
 hrt:{tag:"hormone balance · for her",name:"Hormone balance",img:"/glass/assets/hrt-joy-tall-1.webp",pos:"50% 30%",
  intro:{q:"Let’s see if hormone treatment is right for you.",h:"A few private questions about your health and how you have been feeling. It takes about five minutes."},
  qs:[
   {id:"sym",type:"many",q:"What have you been experiencing?",h:"Choose all that apply.",o:["Hot flashes or night sweats","Trouble sleeping","Mood changes","Low desire","Vaginal dryness or discomfort","Brain fog","Irregular periods"]},
   {id:"state",type:"state",q:"Which state do you live in?",h:"Treatment is prescribed by a provider licensed in your state."},
   {id:"dob",type:"dob",q:"What is your date of birth?",h:"You must be 18 or older."},
   {id:"period",type:"one",q:"When was your last period?",o:["I still have regular periods","My periods are irregular","Less than 12 months ago","More than 12 months ago","I’m not sure"]},
   {id:"uterus",type:"one",q:"Have you had a hysterectomy?",h:"This changes which hormones your provider may prescribe.",o:["No","Yes"]},
   {id:"preg",type:"one",q:"Are you pregnant, breastfeeding or trying to become pregnant?",o:["No","Yes, pregnant","Yes, breastfeeding","Yes, trying to become pregnant"]},
   {id:"safety",type:"many",q:"Do any of these apply to you?",h:"Choose all that apply. These matter for hormone treatment.",o:["Breast cancer, now or in the past","Breast cancer in a close relative","Cancer of the uterus or ovaries","Blood clots in the legs or lungs","Stroke or heart attack","Vaginal bleeding without a known cause","Liver disease","Migraine with aura","High blood pressure",NONE]},
   {id:"smoke",type:"one",q:"Do you smoke or use nicotine?",o:["No","Yes"]},
   {id:"before",type:"one",q:"Have you used hormone treatment before?",o:["No, never","Yes, I use it now","Yes, in the past"]},
   {id:"befored",type:"text",q:"Which treatment and dose, and how did it go?",if:{before:["Yes, I use it now","Yes, in the past"]},ph:"For example: estradiol patch 0.05 mg for a year"},
   {id:"form",type:"one",q:"How would you prefer to take your treatment?",h:"Your provider makes the final decision.",o:["A cream","A patch","A tablet or capsule","No preference"]}
  ].concat(COMMON_END)}
};
