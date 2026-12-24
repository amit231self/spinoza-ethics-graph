# navigation Specification

## Purpose

Makes every view shareable and reversible while keeping a visible record of how the reader reached the current item.

## Requirements

### Requirement: URL-backed state, history, and path strip

The URL SHALL encode the focused node, non-default depth, active trail and step, and disabled Parts. Loading or refreshing MUST restore that view; missing or unknown nodes MUST fall back to `I-P11`, with a notice for unknown references and a canonical URL. Each focus change SHALL push one history entry, Back and Forward MUST restore its state, and a path strip SHALL list recent stops without consecutive duplicates and navigate on activation.

#### Scenario: Direct link and reload restore a view
- **WHEN** the reader opens a URL for `II-P7` at depth two and reloads the page
- **THEN** `II-P7` is focused at depth two before and after the reload

#### Scenario: Trail and filter state survive reload
- **WHEN** the URL contains an active trail stop and disabled Parts and the page is reloaded
- **THEN** the same stop, progress indicator, graph focus, and Part filter state are restored

#### Scenario: Unknown node falls back safely
- **WHEN** the URL names a node that does not exist
- **THEN** the explorer focuses `I-P11`, shows a non-blocking notice about the unknown reference, and updates the URL to `I-P11`

#### Scenario: Missing node uses the default
- **WHEN** the page opens without a node in the URL
- **THEN** the explorer focuses `I-P11` without showing an error

#### Scenario: Back and Forward replay visited stops
- **WHEN** the reader focuses `I-P11`, then `I-P7`, then `I-P6`, presses Back twice, and presses Forward once
- **THEN** focus changes from `I-P6` to `I-P7`, then to `I-P11`, then forward to `I-P7`, with one history entry per focus change

#### Scenario: Path strip records and recalls stops
- **WHEN** several different nodes have been visited
- **THEN** the path strip lists them in visit order with the newest last, and activating an older stop focuses it and appends a new history entry

#### Scenario: Back restores trail progress
- **WHEN** the reader advances a guided trail with Next and then presses browser Back
- **THEN** the previous stop and its step count are restored together
