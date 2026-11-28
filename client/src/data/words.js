// Human Body & Health vocabulary. Picture file = <word>.jpg in public/signs/images
const pic = (word, meaning, aliases = []) => ({
    word,
    clip: null,
    image: `${word}.jpg`,
    meaning,
    isKeyword: true,
    aliases,
});

// Words that have a picture (these become keyword cards)
const withPicture = [
    pic("head", "The top part of the body that holds the brain"),
    pic("eye", "Used for seeing", ["eyes"]),
    pic("ear", "Used for hearing", ["ears"]),
    pic("nose", "Used for breathing and smelling"),
    pic("mouth", "Used for eating, drinking and speaking"),
    pic("tongue", "Helps us taste and speak"),
    pic("arm", "Part of the body from the shoulder to the hand"),
    pic("foot", "The part at the end of the leg that we stand on", ["feet"]),
    pic("stomach", "Organ that breaks down the food we eat"),
    pic("bone", "Hard part inside the body that gives it shape"),
    pic("muscle", "Tissue that helps the body move"),
    pic("brain", "Controls the body and helps us think"),
    pic("heart", "Pumps blood around the body"),
    pic("lung", "Takes in oxygen when we breathe"),
    pic("liver", "Cleans the blood and helps digest food"),
    pic("kidney", "Cleans the blood and makes urine"),
    pic("blood", "Red liquid that carries oxygen and food around the body"),
    pic("vein", "Tube that carries blood back to the heart"),
    pic("nerve", "Carries messages between the brain and the body"),
    pic("skeleton", "All the bones in the body"),
    pic("spine", "The line of bones down the middle of the back"),
    pic("skull", "The bones that protect the brain"),
    pic("rib", "Curved bone that protects the heart and lungs"),
    pic("oxygen", "Gas in the air that our body needs to live"),
    pic("soap", "Used with water to remove dirt and germs"),
    pic("germ", "Tiny living thing that can cause disease"),
    pic("vaccine", "Medicine that protects the body from a disease"),
    pic("medicine", "Given to treat or prevent illness"),
    pic("doctor", "A person trained to treat sick people"),
    pic("hospital", "A place where sick people are treated"),
    pic("vitamin", "Nutrient that helps the body stay healthy"),
    pic("water", "Clear liquid we drink to stay alive"),
    pic("fruit", "Sweet food that grows on plants and trees"),
    pic("vegetable", "Plant food like spinach, carrot or beans"),
    pic("fever", "High body temperature, often a sign of illness"),
];

// Add these AFTER you save their pictures as body.jpg, hand.jpg, skin.jpg,
// milk.jpg, tooth.jpg, exercise.jpg, then paste them into withPicture above:
//   pic("body", "All the parts of a person or animal"),
//   pic("hand", "Used to hold and touch things"),
//   pic("skin", "Covers and protects the whole body"),
//   pic("milk", "White drink that gives calcium and protein"),
//   pic("tooth", "Used to bite and chew food", ["teeth"]),
//   pic("exercise", "Moving the body to stay fit and healthy"),

// Words with no picture yet (known, so they are NOT fingerspelled)
const plainWords = `body hand skin milk tooth exercise face neck shoulder elbow finger thumb chest back leg knee toe hair nail joint throat intestine artery pulse breath digestion circulation respiration heartbeat cell organ system pump sense sight hearing smell taste touch sound pain feel balance health healthy hygiene clean wash bath brush toothpaste towel bacteria virus infection disease nurse clinic tablet injection bandage pharmacy food nutrition protein carbohydrate fat mineral fibre rice egg pulses sugar salt diet snack hungry thirsty eat drink whole remove cold cough headache stomachache cut wound injury fracture allergy rest sleep tired weak strong sick recover temperature emergency ambulance walk run jump play yoga sport posture stretch breathe grow age weight height habit`
    .split(/\s+/)
    .map((word) => ({
        word,
        clip: null,
        image: null,
        meaning: "",
        isKeyword: false,
        aliases: [],
    }));

// Auto-add simple plurals: hands, germs, lungs, pumps ...
export const words = [...withPicture, ...plainWords].map((w) => ({
    ...w,
    aliases: [...new Set([...w.aliases, w.word + "s"])],
}));