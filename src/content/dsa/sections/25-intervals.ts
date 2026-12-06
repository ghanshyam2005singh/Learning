import type { DSASection } from '@/types/dsa';

export const intervalsSection: DSASection = {
  id: 'intervals',
  slug: 'intervals',
  title: 'Intervals & Scheduling',
  description: 'Sort ranges to merge overlaps, choose non-overlapping activities, count active resources, and recognize sweep-line problems.',
  icon: '📅',
  color: 'from-orange-500 to-rose-600',
  subsections: [
    {
      id: 'intervals-foundations',
      title: 'Foundations',
      topics: [
        {
          id: 'interval-patterns',
          slug: 'interval-patterns',
          title: 'Interval Patterns and Boundary Rules',
          type: 'lesson',
          difficulty: 'easy',
          introduction: 'An interval represents a continuous range between a start and an end. Interval problems appear in calendars, resource allocation, booking systems, and event processing. Sorting by an endpoint often turns a global comparison problem into a single pass.',
          theory: `## Model the interval before coding\n\nMost interview problems use closed intervals \`[start, end]\`, but some scheduling problems treat the end as exclusive. That distinction changes whether \`[1, 3]\` overlaps \`[3, 5]\`: closed intervals share 3; half-open intervals \`[1, 3)\` and \`[3, 5)\` do not.\n\nCommon patterns:\n\n- **Merge overlaps:** sort by start; extend the last merged interval when ranges overlap.\n- **Choose the most activities:** sort by end; keep the earliest-ending compatible activity.\n- **Minimum resources:** sort starts and track active end times in a min-heap, or sweep sorted start/end events.\n- **Range updates or coverage:** use difference events and a prefix scan.\n- **Queries over ranges:** sort intervals or queries and process them in order.\n\nFor closed intervals, the usual overlap condition is \`nextStart <= currentEnd\`; for half-open intervals it is often \`nextStart < currentEnd\`. Confirm the contract instead of guessing.\n\n### Recognizing the right sort key\n\nIf a choice frees a resource when its end is earliest, sort by end or maintain a min-heap of ends. If you need to combine ranges, sort by start so every new range can be compared with the current merged range. State why the chosen ordering makes earlier decisions safe.`,
          codeExamples: [
            {
              title: 'Merge overlapping closed intervals',
              language: 'cpp',
              code: `vector<vector<int>> mergeIntervals(vector<vector<int>> intervals) {
    if (intervals.empty()) return {};

    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;

    for (const auto& interval : intervals) {
        if (merged.empty() || interval[0] > merged.back()[1]) {
            merged.push_back(interval);
        } else {
            merged.back()[1] = max(merged.back()[1], interval[1]);
        }
    }
    return merged;
}`,
              explanation: 'Sorting puts intervals in nondecreasing start order. The last merged interval is the only earlier range that can overlap the current one. The `>` check treats touching endpoints as overlapping, which is correct for closed intervals.',
              dryRun: 'Input [[1,3],[2,6],[8,10]] becomes [[1,3],[2,6],[8,10]] after sorting. The first two merge to [1,6]; [8,10] starts after 6, so it remains separate.',
            },
          ],
          commonMistakes: [
            'Using the wrong overlap comparison for closed versus half-open intervals.',
            'Sorting by the wrong endpoint for the decision being made.',
            'Updating an interval end with the new end instead of max(currentEnd, newEnd).',
            'Forgetting empty input or assuming intervals arrive sorted.',
          ],
          revisionNotes: [
            'Write down whether endpoints are inclusive before choosing `<` or `<=`.',
            'Merge intervals by start; maximize compatible activities by earliest end.',
            'A min-heap of end times tracks currently occupied resources.',
          ],
          interviewQuestions: [
            { question: 'Why does sorting by end time help maximize the number of non-overlapping activities?', answer: 'Choosing the compatible activity that finishes earliest leaves at least as much remaining time as any other available choice. Repeating this exchange argument yields a maximum-size schedule.', difficulty: 'medium' },
            { question: 'How does the overlap test differ for closed and half-open intervals?', answer: 'For closed intervals, a next start equal to the current end still shares that endpoint, so it can overlap. For half-open intervals, the end is excluded, so equality is usually compatible.', difficulty: 'medium' },
          ],
          keyTakeaways: [
            'The interval endpoint convention is part of the problem contract.',
            'Sort by the coordinate that makes the greedy choice provably safe.',
            'Use a min-heap when several interval resources can be active at once.',
          ],
        },
      ],
    },
    {
      id: 'intervals-problems',
      title: 'Interview Problems',
      topics: [
        {
          id: 'merge-intervals',
          slug: 'merge-intervals',
          title: 'Merge Intervals',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Sorting',
          problemStatement: 'Given a collection of closed intervals, combine every group of overlapping intervals and return the resulting non-overlapping ranges.',
          constraints: ['Intervals may arrive in any order.', 'Each interval has a start no greater than its end.'],
          examples: [{ input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1,3] overlaps [2,6], so they combine into [1,6].' }],
          approaches: [{
            name: 'Sort by start and merge',
            intuition: 'Once intervals are sorted by start, any interval that can overlap the current merged range appears next. Keep only the range currently being extended.',
            steps: ['Sort intervals by their start.', 'Start the output with the first interval.', 'If the next start is after the last output end, append it.', 'Otherwise extend the last output end to the larger end.'],
            complexity: { time: 'O(n log n)', space: 'O(n) output' },
            code: `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    if (intervals.empty()) return {};
    sort(intervals.begin(), intervals.end());

    vector<vector<int>> result;
    result.push_back(intervals[0]);
    for (int i = 1; i < static_cast<int>(intervals.size()); ++i) {
        if (intervals[i][0] > result.back()[1]) {
            result.push_back(intervals[i]);
        } else {
            result.back()[1] = max(result.back()[1], intervals[i][1]);
        }
    }
    return result;
}`,
          }],
          hints: ['Sort by start coordinate.', 'Only the most recently merged interval can overlap the next interval.', 'For closed intervals, touching endpoints count as overlap.'],
          leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/',
          keyTakeaways: ['Sort first to make overlap checks local.', 'Never shrink a merged interval end; take the maximum end.'],
        },
        {
          id: 'insert-interval',
          slug: 'insert-interval',
          title: 'Insert Interval',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Linear Scan',
          problemStatement: 'Given non-overlapping intervals sorted by start and one additional interval, insert the new interval and merge any ranges it overlaps.',
          constraints: ['The original intervals are sorted by start.', 'The original intervals are mutually non-overlapping.', 'Intervals are closed.'],
          examples: [{ input: 'intervals=[[1,3],[6,9]], newInterval=[2,5]', output: '[[1,5],[6,9]]', explanation: 'The new range overlaps [1,3], so the merged range is [1,5].' }],
          approaches: [{
            name: 'Three linear phases',
            intuition: 'Intervals before the new range can be copied unchanged. Merge every interval that overlaps it. Then append the intervals that start after it.',
            steps: ['Copy intervals whose end is strictly before the new start.', 'Absorb intervals whose start is at most the new end, expanding both bounds.', 'Append the merged interval.', 'Copy the remaining intervals.'],
            complexity: { time: 'O(n)', space: 'O(n) output' },
            code: `vector<vector<int>> insertInterval(vector<vector<int>>& intervals, vector<int> added) {
    vector<vector<int>> result;
    int i = 0;
    const int n = static_cast<int>(intervals.size());

    while (i < n && intervals[i][1] < added[0]) {
        result.push_back(intervals[i++]);
    }
    while (i < n && intervals[i][0] <= added[1]) {
        added[0] = min(added[0], intervals[i][0]);
        added[1] = max(added[1], intervals[i][1]);
        ++i;
    }
    result.push_back(added);
    while (i < n) result.push_back(intervals[i++]);
    return result;
}`,
          }],
          hints: ['Use the sorted and non-overlapping guarantees; a second sort is unnecessary.', 'With closed intervals, an existing end equal to the new start overlaps.', 'Expand both the new start and end while absorbing ranges.'],
          leetcodeUrl: 'https://leetcode.com/problems/insert-interval/',
          keyTakeaways: ['A sorted input can turn a sort-and-merge solution into a single O(n) pass.', 'The three phases make boundary reasoning explicit.'],
        },
        {
          id: 'non-overlapping-intervals',
          slug: 'non-overlapping-intervals',
          title: 'Non-overlapping Intervals',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Greedy + Intervals',
          problemStatement: 'Given intervals, remove the fewest intervals so that the remaining intervals do not overlap. Return the number removed.',
          constraints: ['Intervals use the problem’s compatibility rule: a new interval can follow when its start is at least the previous end.', 'Touching endpoints are allowed without removing either interval.'],
          examples: [{ input: '[[1,2],[2,3],[3,4],[1,3]]', output: '1', explanation: 'Removing [1,3] leaves the largest compatible set under the stated boundary rule.' }],
          approaches: [{
            name: 'Keep the earliest finishing interval',
            intuition: 'Maximize the number kept. Among compatible choices, keeping the interval that ends first leaves the most room for future intervals. The minimum removals equal total intervals minus intervals kept.',
            steps: ['Sort by end time.', 'Keep the first interval.', 'For each next interval, keep it only if it does not overlap the last kept interval.', 'Return the number not kept.'],
            complexity: { time: 'O(n log n)', space: 'O(1) beyond sorting' },
            code: `int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    if (intervals.empty()) return 0;
    sort(intervals.begin(), intervals.end(),
         [](const auto& a, const auto& b) { return a[1] < b[1]; });

    int kept = 1;
    int lastEnd = intervals[0][1];
    for (int i = 1; i < static_cast<int>(intervals.size()); ++i) {
        if (intervals[i][0] >= lastEnd) {
            ++kept;
            lastEnd = intervals[i][1];
        }
    }
    return static_cast<int>(intervals.size()) - kept;
}`,
          }],
          hints: ['Think about maximizing how many intervals remain.', 'Sorting by start does not make the earliest-ending greedy choice explicit.', 'With this problem’s boundary rule, start equal to the last end is compatible.'],
          leetcodeUrl: 'https://leetcode.com/problems/non-overlapping-intervals/',
          keyTakeaways: ['Minimizing removals is equivalent to maximizing the number kept.', 'The endpoint comparison must match the problem’s definition of overlap.'],
        },
        {
          id: 'meeting-rooms',
          slug: 'meeting-rooms',
          title: 'Meeting Rooms',
          type: 'problem',
          difficulty: 'easy',
          pattern: 'Intervals + Sorting',
          problemStatement: 'Given meeting time ranges for one person, determine whether any two meetings overlap.',
          constraints: ['Meeting ranges are represented as [start, end).', 'Meetings that meet exactly at an end/start boundary can use the same room.'],
          examples: [{ input: '[[0,30],[5,10],[15,20]]', output: 'false', explanation: '[0,30) overlaps both later meetings.' }],
          approaches: [{
            name: 'Sort by start and compare neighbours',
            intuition: 'After sorting, if any meeting overlaps an earlier meeting, it overlaps the meeting immediately before it in start order.',
            steps: ['Sort by start time.', 'Compare each meeting start with the previous meeting end.', 'Return false on an overlap; otherwise all meetings fit.'],
            complexity: { time: 'O(n log n)', space: 'O(1) beyond sorting' },
            code: `bool canAttendMeetings(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    for (int i = 1; i < static_cast<int>(intervals.size()); ++i) {
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    }
    return true;
}`,
          }],
          hints: ['Sort all meetings by their start.', 'For half-open meetings, equality at the boundary is not an overlap.'],
          leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms/',
          keyTakeaways: ['A single resource is enough if adjacent sorted meetings do not overlap.', 'Half-open intervals use a strict `<` overlap check here.'],
        },
        {
          id: 'meeting-rooms-ii',
          slug: 'meeting-rooms-ii',
          title: 'Meeting Rooms II',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Min-Heap',
          problemStatement: 'Given meeting time ranges, find the minimum number of rooms required so every meeting can take place.',
          constraints: ['Meeting ranges are represented as [start, end).', 'Meetings with start equal to another meeting’s end can reuse that room.'],
          examples: [{ input: '[[0,30],[5,10],[15,20]]', output: '2', explanation: 'At most two meetings overlap at any point in time.' }],
          approaches: [{
            name: 'Track active meeting ends',
            intuition: 'The smallest end time is the room that becomes free first. Before assigning a new meeting, release every room whose meeting has already ended.',
            steps: ['Sort meetings by start time.', 'Maintain a min-heap of end times for active meetings.', 'Remove heap ends less than or equal to the next start.', 'Add the new end; the largest heap size is the number of rooms needed.'],
            complexity: { time: 'O(n log n)', space: 'O(n)' },
            code: `int minMeetingRooms(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    priority_queue<int, vector<int>, greater<int>> activeEnds;
    int roomsNeeded = 0;

    for (const auto& meeting : intervals) {
        while (!activeEnds.empty() && activeEnds.top() <= meeting[0]) {
            activeEnds.pop();
        }
        activeEnds.push(meeting[1]);
        roomsNeeded = max(roomsNeeded, static_cast<int>(activeEnds.size()));
    }
    return roomsNeeded;
}`,
          }],
          hints: ['Process meetings in start-time order.', 'The earliest end is the only room that could be reused first.', 'Measure the maximum number of simultaneously active meetings.'],
          leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms-ii/',
          keyTakeaways: ['A min-heap of end times represents currently occupied rooms.', 'Use `<=` to release a room when half-open intervals meet at a boundary.'],
        },
        {
          id: 'minimum-arrows-balloons',
          slug: 'minimum-arrows-balloons',
          title: 'Minimum Number of Arrows to Burst Balloons',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Greedy',
          problemStatement: 'Each balloon spans a horizontal interval. Find the minimum number of vertical arrows needed to hit every balloon.',
          constraints: ['An arrow at either endpoint can hit the balloon.', 'Each interval is closed.'],
          examples: [{ input: '[[10,16],[2,8],[1,6],[7,12]]', output: '2', explanation: 'One arrow can hit [1,6] and [2,8], and another can hit [7,12] and [10,16].' }],
          approaches: [{
            name: 'Shoot at the earliest finishing endpoint',
            intuition: 'Sort balloons by their end. When the next balloon starts after the current arrow position, it cannot be hit by that arrow, so place a new arrow at this balloon’s end.',
            steps: ['Sort intervals by end coordinate.', 'Place the first arrow at the first interval end.', 'For each interval, keep the arrow if its start is at or before that position.', 'Otherwise add an arrow at the current interval end.'],
            complexity: { time: 'O(n log n)', space: 'O(1) beyond sorting' },
            code: `int findMinArrowShots(vector<vector<int>>& points) {
    if (points.empty()) return 0;
    sort(points.begin(), points.end(),
         [](const auto& a, const auto& b) { return a[1] < b[1]; });

    int arrows = 1;
    long long arrowPosition = points[0][1];
    for (int i = 1; i < static_cast<int>(points.size()); ++i) {
        if (points[i][0] > arrowPosition) {
            ++arrows;
            arrowPosition = points[i][1];
        }
    }
    return arrows;
}`,
          }],
          hints: ['The earliest-ending balloon restricts where a shared arrow can go.', 'Because endpoints are included, a balloon starting exactly at the arrow position is already hit.', 'Use a wide integer for endpoint values if the constraints allow large coordinates.'],
          leetcodeUrl: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/',
          keyTakeaways: ['This is the same earliest-finish greedy principle as interval scheduling.', 'Closed endpoints make equality compatible with the current arrow.'],
        },
        {
          id: 'interval-list-intersections',
          slug: 'interval-list-intersections',
          title: 'Interval List Intersections',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Two Pointers',
          problemStatement: 'Given two lists of pairwise-disjoint, start-sorted closed intervals, return every interval where one interval from each list overlaps.',
          constraints: ['Each input list is sorted by start.', 'Intervals within one list do not overlap.'],
          examples: [{ input: 'A=[[0,2],[5,10],[13,23],[24,25]], B=[[1,5],[8,12],[15,24],[25,26]]', output: '[[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]]', explanation: 'For each pair, the overlap is [max(starts), min(ends)] when the start does not exceed the end.' }],
          approaches: [{
            name: 'Intersect current intervals and advance the earlier end',
            intuition: 'The current pair contributes an intersection only when their ranges overlap. The interval that ends first cannot overlap any later interval in the other list, so advance that pointer.',
            steps: ['Set one pointer to the start of each list.', 'Compute left=max(starts) and right=min(ends).', 'Append [left,right] when left<=right.', 'Advance the pointer whose interval ends first.'],
            complexity: { time: 'O(m+n)', space: 'O(1) auxiliary, excluding output' },
            code: `vector<vector<int>> intervalIntersection(
    const vector<vector<int>>& first,
    const vector<vector<int>>& second
) {
    vector<vector<int>> result;
    int i = 0, j = 0;
    while (i < static_cast<int>(first.size()) &&
           j < static_cast<int>(second.size())) {
        int left = max(first[i][0], second[j][0]);
        int right = min(first[i][1], second[j][1]);
        if (left <= right) result.push_back({left, right});

        if (first[i][1] < second[j][1]) ++i;
        else ++j;
    }
    return result;
}`,
          }],
          hints: ['The overlap is bounded by the larger start and the smaller end.', 'Advance the interval that finishes first.', 'Equality is an intersection because endpoints are closed.'],
          leetcodeUrl: 'https://leetcode.com/problems/interval-list-intersections/',
          keyTakeaways: ['Two sorted, disjoint interval lists can be intersected in one linear scan.', 'Advance whichever current interval ends first.'],
        },
        {
          id: 'employee-free-time',
          slug: 'employee-free-time',
          title: 'Employee Free Time',
          type: 'problem',
          difficulty: 'hard',
          pattern: 'Intervals + Merge',
          problemStatement: 'Given each employee’s sorted, non-overlapping working intervals, return the finite intervals during which every employee is free.',
          constraints: ['Working intervals are sorted and non-overlapping for each employee.', 'Only gaps between the earliest and latest work intervals are requested.'],
          examples: [{ input: '[[[1,2],[5,6]],[[1,3]],[[4,10]]]', output: '[[3,4]]', explanation: 'After sorting and merging all work intervals, the gap between [1,3] and [4,10] is [3,4].' }],
          approaches: [{
            name: 'Flatten, sort, then collect gaps',
            intuition: 'A time is free for everyone exactly when it lies in a gap between the union of all work intervals. Merge that union while scanning in start order.',
            steps: ['Flatten all employees’ intervals into one list.', 'Sort the list by start time.', 'Track the end of the current union interval.', 'When the next start is after the current end, emit the gap and start a new union interval.'],
            complexity: { time: 'O(N log N)', space: 'O(N)' },
            code: `vector<vector<int>> employeeFreeTime(
    const vector<vector<vector<int>>>& schedule
) {
    vector<vector<int>> work;
    for (const auto& employee : schedule)
        for (const auto& interval : employee)
            work.push_back(interval);

    if (work.empty()) return {};
    sort(work.begin(), work.end());
    vector<vector<int>> freeTime;
    int currentEnd = work.front()[1];
    for (int i = 1; i < static_cast<int>(work.size()); ++i) {
        if (work[i][0] > currentEnd) {
            freeTime.push_back({currentEnd, work[i][0]});
            currentEnd = work[i][1];
        } else {
            currentEnd = max(currentEnd, work[i][1]);
        }
    }
    return freeTime;
}`,
          }],
          hints: ['Combine all employees’ work intervals into one union.', 'Free time is the gap between consecutive merged work ranges.', 'Do not emit unbounded time before the first or after the last interval.'],
          leetcodeUrl: 'https://leetcode.com/problems/employee-free-time/',
          keyTakeaways: ['The intersection of everyone’s free time is the complement of the union of everyone’s work time.', 'Sort and merge before reporting gaps.'],
        },
        {
          id: 'my-calendar-i',
          slug: 'my-calendar-i',
          title: 'My Calendar I',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Ordered Map',
          problemStatement: 'Build a calendar that accepts a booking [start,end) only when it does not overlap any previously accepted booking.',
          constraints: ['Bookings use half-open intervals.', 'A booking that ends when another begins is allowed.'],
          examples: [{ input: 'book(10,20), book(15,25), book(20,30)', output: 'true, false, true', explanation: '[15,25) overlaps [10,20), while [20,30) starts exactly when the first booking ends.' }],
          approaches: [{
            name: 'Find the nearest previous booking',
            intuition: 'Store accepted bookings in an ordered map keyed by start. The only possible conflicting booking before a new start is its immediate predecessor; then check the next booking.',
            steps: ['Find the first stored start not less than the requested start.', 'Reject if that next booking starts before the requested end.', 'Check the predecessor and reject if its end is after the requested start.', 'Insert the booking when neither neighbour conflicts.'],
            complexity: { time: 'O(log n) per booking', space: 'O(n)' },
            code: `class MyCalendar {
    map<int, int> bookings;
public:
    bool book(int start, int end) {
        auto next = bookings.lower_bound(start);
        if (next != bookings.end() && next->first < end) return false;
        if (next != bookings.begin() && prev(next)->second > start) return false;
        bookings[start] = end;
        return true;
    }
};`,
          }],
          hints: ['Because accepted intervals never overlap, only the adjacent bookings need checking.', 'Use half-open rules: end==next start is allowed.'],
          leetcodeUrl: 'https://leetcode.com/problems/my-calendar-i/',
          keyTakeaways: ['An ordered map gives a logarithmic insertion point and limits overlap checks to neighbours.', 'Half-open intervals do not overlap at a shared boundary.'],
        },
        {
          id: 'my-calendar-ii',
          slug: 'my-calendar-ii',
          title: 'My Calendar II',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Overlap Tracking',
          problemStatement: 'Accept a half-open booking unless it would cause any time point to be covered by three bookings.',
          constraints: ['A double booking is allowed.', 'A triple booking must be rejected without changing the calendar.'],
          examples: [{ input: 'book(10,20), book(15,25), book(17,19)', output: 'true, true, false', explanation: '[15,20) is already double-booked, so the third request would create a triple booking.' }],
          approaches: [{
            name: 'Track single and double-booked regions',
            intuition: 'A new booking is invalid if it intersects any region already covered twice. Otherwise, add each intersection with existing bookings to the double-booked list, then store the booking.',
            steps: ['Check the candidate against every double-booked interval; reject on overlap.', 'Compute each overlap between the candidate and an existing booking.', 'Append those intersections to the double-booked regions.', 'Append the candidate booking.'],
            complexity: { time: 'O(n²) total across n bookings', space: 'O(n²) worst case' },
            code: `class MyCalendarTwo {
    vector<pair<int, int>> bookings;
    vector<pair<int, int>> doubleBooked;
public:
    bool book(int start, int end) {
        for (const auto& interval : doubleBooked)
            if (max(start, interval.first) < min(end, interval.second))
                return false;

        for (const auto& interval : bookings) {
            int overlapStart = max(start, interval.first);
            int overlapEnd = min(end, interval.second);
            if (overlapStart < overlapEnd)
                doubleBooked.push_back({overlapStart, overlapEnd});
        }
        bookings.push_back({start, end});
        return true;
    }
};`,
          }],
          hints: ['For half-open intervals, overlap has positive length only when max(starts)<min(ends).', 'A new interval is safe exactly when it avoids every already-double-booked range.', 'Reject before mutating state.'],
          leetcodeUrl: 'https://leetcode.com/problems/my-calendar-ii/',
          keyTakeaways: ['Store the regions where two bookings already overlap.', 'Validate first; mutate the calendar only after the request is known to be safe.'],
        },
        {
          id: 'my-calendar-iii',
          slug: 'my-calendar-iii',
          title: 'My Calendar III',
          type: 'problem',
          difficulty: 'hard',
          pattern: 'Sweep Line + Ordered Map',
          problemStatement: 'After each half-open booking, return the maximum number of simultaneous bookings seen so far.',
          constraints: ['Bookings can overlap any number of times.', 'End events at a timestamp occur before start events at that timestamp.'],
          examples: [{ input: 'book(10,20), book(50,60), book(10,40), book(5,15), book(5,10), book(25,55)', output: '1, 1, 2, 3, 3, 3', explanation: 'The ordered event counts are prefix-summed to find the maximum concurrent bookings.' }],
          approaches: [{
            name: 'Store event deltas and sweep in order',
            intuition: 'A booking adds one active interval at its start and removes one at its end. Summing event deltas in timestamp order reveals the number active at every point.',
            steps: ['Add +1 at start and -1 at end.', 'Walk event times in sorted order.', 'Maintain the active count and its maximum.', 'Return the maximum after inserting the new booking.'],
            complexity: { time: 'O(n log n) per booking', space: 'O(n)' },
            code: `class MyCalendarThree {
    map<int, int> delta;
public:
    int book(int start, int end) {
        ++delta[start];
        --delta[end];
        int active = 0, maximum = 0;
        for (const auto& [time, change] : delta) {
            (void)time;
            active += change;
            maximum = max(maximum, active);
        }
        return maximum;
    }
};`,
          }],
          hints: ['A booking becomes two signed events.', 'The prefix sum of event deltas is the number of active bookings.', 'For half-open intervals, same-time end and start changes net out before the next span.'],
          leetcodeUrl: 'https://leetcode.com/problems/my-calendar-iii/',
          keyTakeaways: ['Sweep-line event deltas turn overlap counting into a prefix sum.', 'An ordered map keeps event coordinates sorted as bookings arrive.'],
        },
        {
          id: 'minimum-interval-to-include-each-query',
          slug: 'minimum-interval-to-include-each-query',
          title: 'Minimum Interval to Include Each Query',
          type: 'problem',
          difficulty: 'hard',
          pattern: 'Intervals + Min-Heap + Sorting',
          problemStatement: 'For each query value, find the length of the smallest interval containing it, or -1 if none contains it.',
          constraints: ['Intervals and queries may be in any order.', 'Interval endpoints are inclusive.'],
          examples: [{ input: 'intervals=[[1,4],[2,4],[3,6],[4,4]], queries=[2,3,4,5]', output: '[3,3,1,4]', explanation: 'For query 4, the single-point interval [4,4] is the smallest containing interval.' }],
          approaches: [{
            name: 'Sort queries and activate intervals',
            intuition: 'Process query positions in increasing order. Add intervals once their start is reached, and keep candidates ordered by length; discard any candidate whose end is already before the query.',
            steps: ['Sort intervals by start and sort (query,index) pairs.', 'Before each query, push every interval whose start<=query into a min-heap keyed by length.', 'Remove heap entries whose end<query.', 'The heap top is the shortest interval containing the query.'],
            complexity: { time: 'O((n+q) log(n+q))', space: 'O(n+q)' },
            code: `vector<int> minInterval(
    vector<vector<int>>& intervals,
    vector<int>& queries
) {
    sort(intervals.begin(), intervals.end());
    vector<pair<int, int>> orderedQueries;
    for (int i = 0; i < static_cast<int>(queries.size()); ++i)
        orderedQueries.push_back({queries[i], i});
    sort(orderedQueries.begin(), orderedQueries.end());

    using Candidate = pair<int, int>; // (length, end)
    priority_queue<Candidate, vector<Candidate>, greater<Candidate>> candidates;
    vector<int> answer(queries.size(), -1);
    int i = 0;
    for (const auto& [value, originalIndex] : orderedQueries) {
        while (i < static_cast<int>(intervals.size()) && intervals[i][0] <= value) {
            int length = intervals[i][1] - intervals[i][0] + 1;
            candidates.push({length, intervals[i][1]});
            ++i;
        }
        while (!candidates.empty() && candidates.top().second < value)
            candidates.pop();
        if (!candidates.empty()) answer[originalIndex] = candidates.top().first;
    }
    return answer;
}`,
          }],
          hints: ['Sort queries while keeping each original index.', 'A min-heap can prioritize interval length.', 'An expired interval can be discarded once its end is before the current sorted query.'],
          leetcodeUrl: 'https://leetcode.com/problems/minimum-interval-to-include-each-query/',
          keyTakeaways: ['Sorting queries lets intervals be activated only once.', 'Inclusive interval length is end-start+1; expiration uses end<query.'],
        },
        {
          id: 'divide-intervals-into-groups',
          slug: 'divide-intervals-into-groups',
          title: 'Divide Intervals Into Minimum Number of Groups',
          type: 'problem',
          difficulty: 'medium',
          pattern: 'Intervals + Min-Heap',
          problemStatement: 'Partition closed intervals into the fewest groups so that no two intervals in the same group overlap.',
          constraints: ['Intervals are closed, so intervals sharing an endpoint overlap.'],
          examples: [{ input: '[[5,10],[6,8],[1,5],[2,3],[1,10]]', output: '3', explanation: 'At least three intervals overlap at time 6, and three groups are sufficient.' }],
          approaches: [{
            name: 'Track the end of each active group',
            intuition: 'Process intervals by start time. Reuse a group only when its previous closed interval ends strictly before the next start. Otherwise a new group is needed.',
            steps: ['Sort intervals by start.', 'Keep each group’s current end in a min-heap.', 'If the smallest end is less than the next start, reuse that group.', 'Push the current interval end; the maximum heap size is the number of groups required.'],
            complexity: { time: 'O(n log n)', space: 'O(n)' },
            code: `int minGroups(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    priority_queue<int, vector<int>, greater<int>> groupEnds;
    for (const auto& interval : intervals) {
        if (!groupEnds.empty() && groupEnds.top() < interval[0])
            groupEnds.pop();
        groupEnds.push(interval[1]);
    }
    return static_cast<int>(groupEnds.size());
}`,
          }],
          hints: ['The answer is at least the maximum number of intervals overlapping at one point.', 'For closed intervals, an end equal to the next start is still a conflict.', 'A min-heap exposes the group that becomes free first.'],
          leetcodeUrl: 'https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups/',
          keyTakeaways: ['The minimum group count equals peak simultaneous overlap.', 'For closed intervals, release a group only when end<nextStart.'],
        },
      ],
    },
  ],
};
