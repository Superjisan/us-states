export const states = `AL Alabama|Montgomery
AK Alaska|Juneau
AZ Arizona|Phoenix
AR Arkansas|Little Rock
CA California|Sacramento
CO Colorado|Denver
CT Connecticut|Hartford
DE Delaware|Dover
FL Florida|Tallahassee
GA Georgia|Atlanta
HI Hawaii|Honolulu
ID Idaho|Boise
IL Illinois|Springfield
IN Indiana|Indianapolis
IA Iowa|Des Moines
KS Kansas|Topeka
KY Kentucky|Frankfort
LA Louisiana|Baton Rouge
ME Maine|Augusta
MD Maryland|Annapolis
MA Massachusetts|Boston
MI Michigan|Lansing
MN Minnesota|Saint Paul
MS Mississippi|Jackson
MO Missouri|Jefferson City
MT Montana|Helena
NE Nebraska|Lincoln
NV Nevada|Carson City
NH New Hampshire|Concord
NJ New Jersey|Trenton
NM New Mexico|Santa Fe
NY New York|Albany
NC North Carolina|Raleigh
ND North Dakota|Bismarck
OH Ohio|Columbus
OK Oklahoma|Oklahoma City
OR Oregon|Salem
PA Pennsylvania|Harrisburg
RI Rhode Island|Providence
SC South Carolina|Columbia
SD South Dakota|Pierre
TN Tennessee|Nashville
TX Texas|Austin
UT Utah|Salt Lake City
VT Vermont|Montpelier
VA Virginia|Richmond
WA Washington|Olympia
WV West Virginia|Charleston
WI Wisconsin|Madison
WY Wyoming|Cheyenne`.split("\n").map(line => {
  const [name, capital] = line.slice(3).split("|");
  return { code: line.slice(0, 2), name, capital };
});

export function shuffledStates() {
  const rounds = [...states];
  for (let index = rounds.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [rounds[index], rounds[other]] = [rounds[other], rounds[index]];
  }
  return rounds;
}

function normalize(text) {
  return text.trim().replace(/\s+/g, " ").toLowerCase().replace(/^st\.? /, "saint ");
}

export function isCorrect(guess, state, field = "name") {
  return normalize(guess) === normalize(state[field]);
}

export function flagUrl(state) {
  return `./flags/us-${state.code.toLowerCase()}.svg`;
}
