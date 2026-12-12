/**
 * Names the admin importer offers as a starting list. Only names: every fact
 * (scores, cost, admit rate) comes from College Scorecard, and deadlines are
 * entered by hand from each college's own site.
 */
export const STARTER_COLLEGES = [
  "Harvard University", "Yale University", "Princeton University", "Columbia University in the City of New York",
  "Massachusetts Institute of Technology", "Stanford University", "University of Pennsylvania", "Brown University",
  "Dartmouth College", "Cornell University", "Duke University", "University of Chicago", "Northwestern University",
  "Johns Hopkins University", "California Institute of Technology", "Rice University", "Vanderbilt University",
  "Washington University in St Louis", "Emory University", "Georgetown University", "Carnegie Mellon University",
  "University of Notre Dame", "University of Southern California", "New York University", "Tufts University",
  "Boston University", "Northeastern University", "Boston College", "University of Rochester", "Case Western Reserve University",
  "Tulane University of Louisiana", "Lehigh University", "Rensselaer Polytechnic Institute", "Wake Forest University",
  "Brandeis University", "University of Miami", "Georgia Institute of Technology-Main Campus", "University of Michigan-Ann Arbor",
  "University of California-Berkeley", "University of California-Los Angeles", "University of California-San Diego",
  "University of California-Davis", "University of California-Irvine", "University of Virginia-Main Campus",
  "University of North Carolina at Chapel Hill", "University of Illinois Urbana-Champaign", "University of Wisconsin-Madison",
  "University of Washington-Seattle Campus", "The University of Texas at Austin", "Purdue University-Main Campus",
  "Ohio State University-Main Campus", "Pennsylvania State University-Main Campus", "University of Maryland-College Park",
  "University of Minnesota-Twin Cities", "Michigan State University", "Arizona State University Campus Immersion",
  "University of Florida", "Rutgers University-New Brunswick", "Texas A & M University-College Station", "Indiana University-Bloomington",
  "Williams College", "Amherst College", "Swarthmore College", "Pomona College", "Wellesley College", "Bowdoin College",
  "Middlebury College", "Carleton College", "Davidson College", "Grinnell College", "Colby College", "Hamilton College",
  "Haverford College", "Vassar College", "Colgate University", "Macalester College", "Oberlin College", "Bates College",
  "Smith College", "Bryn Mawr College", "Mount Holyoke College", "Wesleyan University", "Trinity College", "Union College",
  "Franklin and Marshall College", "Dickinson College", "Skidmore College", "Bard College", "Kenyon College", "Denison University",
  "Lafayette College", "Bucknell University", "University of Richmond", "Connecticut College", "Occidental College",
  "Whitman College", "Reed College", "Soka University of America", "Berea College", "Clark University", "Drexel University",
] as const;
