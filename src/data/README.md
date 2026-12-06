# Speaking history

`speaking-history.json` supplies the plain conference list below the talk cards. It contains all 59 conference names and their years from `Events!A8:C66` in `anton-arhipov-speaking-history.xlsx`, the speaking-history inventory dated 29 November 2026. Each record has a `name` and a `years` array, displayed as a comma-separated list beside the conference name.

The list includes all conference entries as requested, including those whose workbook evidence is limited to a programme or announcement. Meetup entries are excluded. Each conference name appears once, with the workbook's normalized names retained, including Riga DevDays and Devoxx Poland.

Keep the names in alphabetical order and each conference's years in ascending order when updating the list. Include only the individual years listed in the source; do not turn gaps into continuous ranges. The site reads the JSON file directly and does not require the workbook at build time.
