import { words } from "../data/words";

// Words dropped before signing (ISL leaves most of these out)
const STOPWORDS = new Set([
    "the", "a", "an", "is", "are", "am", "was", "were", "be", "to", "of",
    "and", "in", "on", "it", "this", "that", "by", "for", "at", "as",
    "we", "you", "your", "our", "my", "with", "through", "from", "into",
    "can", "will", "do", "does", "they", "he", "she", "his", "her", "their",
]);

const lookup = new Map();
words.forEach((w) => {
    lookup.set(w.word, w);
    (w.aliases || []).forEach((a) => lookup.set(a, w));
});

// "plants" -> "plant", "makes" -> "make", "called" -> "call"
function candidates(w) {
    const c = [w];
    if (w.endsWith("ies")) c.push(w.slice(0, -3) + "y");
    if (w.endsWith("es")) c.push(w.slice(0, -2));
    if (w.endsWith("s")) c.push(w.slice(0, -1));
    if (w.endsWith("ing")) {
        c.push(w.slice(0, -3));
        c.push(w.slice(0, -3) + "e");
    }
    if (w.endsWith("ed")) {
        c.push(w.slice(0, -2));
        c.push(w.slice(0, -1));
    }
    return c;
}

function findEntry(w) {
    for (const c of candidates(w)) {
        if (lookup.has(c)) return lookup.get(c);
    }
    return null;
}

// Returns [{type:"sign", word, entry} | {type:"spell", word, letters, entry?}]
// "sign"  = the word has a clip or a picture
// "spell" = no clip and no picture, so it is fingerspelled with the alphabet clips
export function textToSign(sentence = "") {
    const tokens = [];
    sentence
        .toLowerCase()
        .replace(/[^a-z\s]/g, " ")
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w) => {
            if (STOPWORDS.has(w)) return;
            const entry = findEntry(w);
            if (entry && (entry.clip || entry.image)) {
                tokens.push({ type: "sign", word: w, entry });
            } else {
                tokens.push({
                    type: "spell",
                    word: w,
                    letters: w.toUpperCase().split(""),
                    entry: entry || null, // kept so keyword cards still work
                });
            }
        });
    return tokens;
}

// Unique keyword entries found in the sentence
export function extractKeywords(tokens) {
    const seen = new Set();
    const out = [];
    tokens.forEach((t) => {
        if (t.entry && t.entry.isKeyword && !seen.has(t.entry.word)) {
            seen.add(t.entry.word);
            out.push(t.entry);
        }
    });
    return out;
}