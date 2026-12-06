import type { DSASection } from '@/types/dsa';

export const advancedPatternsSection: DSASection = {
  id: 'advanced-patterns',
  slug: 'advanced-patterns',
  title: 'Advanced Interview Patterns',
  description: 'Combine familiar techniques for constrained search, event processing, subset states, streaming data, and data-structure design.',
  icon: '🧩',
  color: 'from-fuchsia-600 to-purple-700',
  subsections: [
    {
      id: 'advanced-patterns-techniques',
      title: 'Techniques',
      topics: [
        {
          id: 'meet-in-the-middle',
          slug: 'meet-in-the-middle',
          title: 'Meet in the Middle',
          type: 'lesson',
          difficulty: 'hard',
          introduction: 'Meet in the middle is useful when exhaustive search over n items is too expensive, but splitting the input into two halves makes each half small enough to enumerate. It trades an O(2ⁿ) search for roughly O(2ⁿ⁄²) generated states plus the cost of combining them.',
          theory: `## When to split the search\n\nFor a subset problem with around 40 items, enumerating all 2⁴⁰ subsets is usually impractical. Split the items into two groups of about 20. Enumerate each group’s subset sums, then combine one left sum with a compatible right sum.\n\nFor a target sum, sort one list and use binary search for the complement of each sum in the other list. For minimizing an absolute difference, inspect the nearest right-side sums around the desired complement. The key is that every full solution is formed by exactly one subset from each half.\n\nThis technique is most useful when n is too large for full enumeration but small enough that 2ⁿ⁄² states fit in memory. It is not a general replacement for dynamic programming when a compact state already exists.`,
          codeExamples: [
            {
              title: 'Generate all subset sums for one half',
              language: 'cpp',
              code: `vector<long long> subsetSums(const vector<int>& values) {
    vector<long long> sums{0};
    for (int value : values) {
        int oldSize = static_cast<int>(sums.size());
        for (int i = 0; i < oldSize; ++i) {
            sums.push_back(sums[i] + value);
        }
    }
    return sums;
}`,
              explanation: 'For every item, each old subset either excludes it (the existing sum) or includes it (the old sum plus the item). A half with k items produces 2^k sums and uses O(2^k) memory.',
              dryRun: 'For [2, 5], the sums start as [0], then become [0,2], then [0,2,5,7].',
            },
          ],
          commonMistakes: [
            'Using meet-in-the-middle when the input is too large for either half’s exponential list.',
            'Forgetting that duplicate subset sums can represent different choices.',
            'Combining sums without checking integer overflow or the exact target boundary.',
          ],
          revisionNotes: ['Split the input, enumerate each half, and combine complementary states.', 'Expect O(2ⁿ⁄²) time and memory, not polynomial time.', 'Use binary search or a two-pointer merge to combine the halves efficiently.'],
          interviewQuestions: [
            { question: 'What kind of input size suggests meet in the middle?', answer: 'A size too large for O(2ⁿ) enumeration but small enough that each half can produce roughly 2ⁿ⁄² states, often around a few dozen elements depending on memory and time limits.', difficulty: 'hard' },
            { question: 'How does meet in the middle differ from dynamic programming?', answer: 'Meet in the middle explicitly enumerates partial choices from two halves and matches them. Dynamic programming combines repeated subproblems through a reusable state table. Which is better depends on n, the state domain, and the constraints.', difficulty: 'hard' },
          ],
          keyTakeaways: ['Use when the search space is exponential but the input can be split into manageable halves.', 'Prove that every complete candidate has exactly one representation as a left-half and right-half choice.'],
        },
        {
          id: 'sweep-line',
          slug: 'sweep-line',
          title: 'Sweep Line and Event Processing',
          type: 'lesson',
          difficulty: 'medium',
          introduction: 'A sweep-line algorithm sorts important coordinates or times, then moves through them while maintaining only the state that is currently active. It avoids comparing every pair of objects when their relationships change only at a small set of events.',
          theory: `## Convert ranges into events\n\nFor each interval, create an event at its start and another at its end. Sort events, update the active state as the sweep passes each coordinate, and record the result between events. This is used for maximum overlap, calendar bookings, skyline-like geometry, and offline range queries.\n\nThe order of equal-coordinate events matters. If intervals are half-open \`[start, end)\`, process an ending event before a starting event at the same coordinate when computing simultaneous occupancy. For closed intervals, endpoint behavior may require the opposite order. Make this rule explicit before implementing the comparator.\n\nA difference array is a discrete sweep: add a change at the beginning of a range and remove it just after the range; a prefix sum reconstructs the active value at every position.`,
          codeExamples: [
            {
              title: 'Count the maximum number of simultaneous half-open meetings',
              language: 'cpp',
              code: `int maximumOverlap(const vector<vector<int>>& intervals) {
    vector<pair<int, int>> events;
    for (const auto& interval : intervals) {
        events.push_back({interval[0], 1});
        events.push_back({interval[1], -1});
    }

    // At equal times, end events (-1) sort before start events (+1).
    sort(events.begin(), events.end());
    int active = 0;
    int maximumActive = 0;
    for (const auto& [time, change] : events) {
        (void)time;
        active += change;
        maximumActive = max(maximumActive, active);
    }
    return maximumActive;
}`,
              explanation: 'Each start adds one active meeting and each end removes one. Lexicographic pair sorting places -1 before +1 at equal times, matching half-open intervals where a meeting ending at t does not overlap one starting at t.',
            },
          ],
          commonMistakes: [
            'Processing tied events in an order that contradicts inclusive or exclusive endpoint semantics.',
            'Forgetting to sort the events or to update the active state at every coordinate.',
            'Using a sweep line when the coordinate domain is small enough for a simpler difference array, or vice versa.',
          ],
          revisionNotes: ['Create start/end events, sort, and maintain the active state.', 'Define the order of tied events from the interval boundary rules.', 'Use event sorting for sparse coordinates and difference arrays for compact discrete ranges.'],
          interviewQuestions: [
            { question: 'Why can event sorting replace checking every pair of intervals?', answer: 'The active set changes only at interval boundaries. Sorting those O(n) boundaries lets the algorithm process every change in order, rather than comparing all O(n²) pairs.', difficulty: 'medium' },
            { question: 'Why must equal-time events have a deliberate tie-break rule?', answer: 'The tie order determines whether an interval ending at the same coordinate as another starts is considered overlapping. It must match whether the ranges include or exclude their endpoints.', difficulty: 'hard' },
          ],
          keyTakeaways: ['Think in terms of state changes at sorted events.', 'Tie ordering is part of correctness, not a cosmetic sorting choice.'],
        },
        {
          id: 'bitmask-dp',
          slug: 'bitmask-dp',
          title: 'Bitmask Dynamic Programming',
          type: 'lesson',
          difficulty: 'hard',
          introduction: 'Bitmask DP stores a small subset of items in the bits of an integer. It is useful when the input has a small number of elements and the future depends on both a position and which elements have already been used.',
          theory: `## Design the state\n\nFor n items, an integer mask can represent each subset: bit i is 1 when item i is included. There are 2ⁿ masks. A common state is \`dp[mask][last]\`: the best cost of reaching a state that has visited exactly the items in mask and ends at last.\n\nTo add an unused next item, test whether its bit is off, then transition to the larger mask. The running time is often O(n² 2ⁿ), so this is appropriate only for small n. State definition and transition should be written down before allocating the table.\n\nUse unsigned shifts such as \`1 << i\` only when i is within the width of the type. For larger masks, choose an appropriate unsigned integer type and respect its bit width.`,
          codeExamples: [
            {
              title: 'Subset membership and adding one item',
              language: 'cpp',
              code: `bool isSelected(int mask, int item) {
    return (mask & (1 << item)) != 0;
}

int addItem(int mask, int item) {
    return mask | (1 << item);
}`,
              explanation: 'A bitwise AND checks whether the item bit is set. A bitwise OR sets it without changing other bits. In a DP transition, skip an item whose bit is already set.',
            },
          ],
          commonMistakes: [
            'Using a bitmask when n is too large for 2ⁿ states or the integer bit width.',
            'Defining a state that omits information needed to determine future transitions.',
            'Mixing signed shifts, invalid shift counts, or sentinel values that overflow when extended.',
          ],
          revisionNotes: ['A mask encodes a subset; a DP state often pairs that mask with a current position.', 'The state space is exponential, so check n first.', 'Transitions set one previously unset bit and update the new state.'],
          interviewQuestions: [
            { question: 'What does the mask represent in a bitmask DP state?', answer: 'Usually a subset of a small set of items. Each bit records whether one item has been selected, visited, or assigned.', difficulty: 'medium' },
            { question: 'Why is bitmask DP limited to small n?', answer: 'There are 2ⁿ possible subsets, so both runtime and memory can grow exponentially even though the state representation itself is compact.', difficulty: 'hard' },
          ],
          keyTakeaways: ['Use bitmasks to represent subsets compactly when n is small.', 'The DP transition must preserve exactly the information future decisions need.'],
        },
        {
          id: 'reservoir-sampling',
          slug: 'reservoir-sampling',
          title: 'Reservoir Sampling',
          type: 'lesson',
          difficulty: 'hard',
          introduction: 'Reservoir sampling chooses a uniformly random item from a stream whose length may be unknown, using constant extra memory. It is useful when the data cannot be stored in full or when items arrive incrementally.',
          theory: `## Why the replacement probability works\n\nKeep the first item as the current sample. When the i-th item arrives (using one-based indexing), select it with probability 1/i. If selected, replace the current sample.\n\nAfter processing i items, every item has probability 1/i of being selected: the newest item is selected with probability 1/i; an earlier item survives with probability \((1/(i-1)) × ((i-1)/i) = 1/i\). This gives a uniform sample without knowing the stream length in advance.\n\nUse a random-number generator that is appropriate for the application. This method is for sampling, not for security-sensitive randomness.`,
          codeExamples: [
            {
              title: 'Select one item uniformly from a stream',
              language: 'cpp',
              code: `#include <random>
#include <stdexcept>
#include <vector>
using namespace std;

int chooseOne(const vector<int>& stream, mt19937& randomEngine) {
    if (stream.empty()) {
        throw invalid_argument("cannot sample an empty stream");
    }

    int chosen = 0;
    for (int i = 0; i < static_cast<int>(stream.size()); ++i) {
        uniform_int_distribution<int> pick(1, i + 1);
        if (pick(randomEngine) == 1) {
            chosen = stream[i];
        }
    }
    return chosen;
}`,
              explanation: 'At item i (zero-based), the distribution chooses uniformly from 1 through i+1. Replacing only when it returns 1 gives the new item a 1/(i+1) chance while preserving equal probability for every previous item. The caller supplies and seeds the random engine.',
            },
          ],
          commonMistakes: [
            'Choosing every arriving item with the same fixed replacement probability instead of 1/i.',
            'Using modulo reduction on random values when uniformity matters.',
            'Using a general-purpose pseudorandom generator for cryptographic secrets.',
          ],
          revisionNotes: ['At the i-th item, replace the sample with probability 1/i.', 'The invariant is that each processed item has equal selection probability.', 'Time is O(n), extra space is O(1), and the stream length need not be known ahead of time.'],
          interviewQuestions: [
            { question: 'How does reservoir sampling select one element uniformly from a stream?', answer: 'Keep the first element. For each later element i, replace the current sample with probability 1/i. The replacement chance preserves an equal 1/n probability for every item after n items.', difficulty: 'hard' },
            { question: 'What is the extra space complexity of one-item reservoir sampling?', answer: 'O(1), because it stores only the current sample and a count or index.', difficulty: 'medium' },
          ],
          keyTakeaways: ['Reservoir sampling handles unknown-length streams with constant memory.', 'The probability at step i must be tied to the number of items seen so far.'],
        },
        {
          id: 'data-structure-design',
          slug: 'data-structure-design',
          title: 'Design Problems: Combine Structures to Meet Operations',
          type: 'lesson',
          difficulty: 'medium',
          introduction: 'Design questions ask you to implement a small API with target operation costs. The main skill is choosing a combination of structures whose strengths complement one another, then maintaining their invariants after every update.',
          theory: `## Start from the operation table\n\nWrite down every operation and its required complexity before choosing a representation. For an LRU cache, a hash map gives average O(1) lookup by key while a doubly linked list gives O(1) removal and movement to the most-recent position. For a running median, two heaps divide the values into lower and upper halves. For random selection, a vector supports O(1) indexing and a map can locate an item's current index.\n\n| Need | Useful combination | Invariant to preserve |\n| --- | --- | --- |\n| O(1) key lookup + recency order | Hash map + doubly linked list | List order is least- to most-recent |\n| Running median | Max-heap + min-heap | Heap sizes differ by at most one |\n| O(1) insert/remove/random item | Vector + index map | Map points to the item's current vector index |\n| Time-based key lookup | Ordered history + binary search | Timestamps remain sorted per key |\n\nFor each operation, describe what changes in every structure. Test repeated keys, missing values, capacity limits, duplicate values, and updates that move an item between partitions.`,
          codeExamples: [
            {
              title: 'LRU cache: hash map plus recency list',
              language: 'cpp',
              code: `#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

class LRUCache {
    int capacity;
    list<pair<int, int>> recency;
    unordered_map<int, list<pair<int, int>>::iterator> byKey;

public:
    explicit LRUCache(int maxItems) : capacity(maxItems) {}

    int get(int key) {
        auto found = byKey.find(key);
        if (found == byKey.end()) return -1;
        recency.splice(recency.begin(), recency, found->second);
        return found->second->second;
    }

    void put(int key, int value) {
        if (capacity <= 0) return;
        auto found = byKey.find(key);
        if (found != byKey.end()) {
            found->second->second = value;
            recency.splice(recency.begin(), recency, found->second);
            return;
        }

        recency.emplace_front(key, value);
        byKey[key] = recency.begin();
        if (static_cast<int>(recency.size()) > capacity) {
            byKey.erase(recency.back().first);
            recency.pop_back();
        }
    }
};`,
              explanation: 'The list keeps the most-recent item at the front; `splice` moves a node without invalidating its iterator. The hash map finds that node in average O(1) time. When capacity is exceeded, the list back is least-recent and can be evicted in O(1).',
            },
          ],
          commonMistakes: [
            'Choosing structures from familiarity rather than from the required operation costs.',
            'Updating one structure while forgetting to update the index or ordering in another.',
            'Not defining behavior for duplicate keys, missing items, or empty state.',
          ],
          revisionNotes: ['Translate the API into required operations and complexity targets.', 'Combine data structures when one structure cannot satisfy all targets.', 'State and re-check the representation invariant after every operation.'],
          interviewQuestions: [
            { question: 'Why does an LRU cache commonly combine a hash map with a doubly linked list?', answer: 'The map locates a key in average O(1) time. The doubly linked list can remove or move the corresponding node in O(1), while its ends represent least- and most-recent entries.', difficulty: 'medium' },
            { question: 'What should you do when a design problem gives operation complexity requirements?', answer: 'List the operations and target costs first, choose structures that meet those costs, define their shared invariants, and verify that every operation updates all structures consistently.', difficulty: 'easy' },
          ],
          keyTakeaways: ['Design the API around explicit complexity goals.', 'Multiple structures are powerful only when their shared invariants stay synchronized.'],
        },
      ],
    },
  ],
};
