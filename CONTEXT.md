# vMix Master

A browser dashboard that controls one or several vMix systems at once, so an operator can run a production from a single page.

## Language

**Instance**:
One vMix system added to the dashboard, with a name and an address.
_Avoid_: Box, system, machine

**Master**:
The instance the dashboard is currently showing and controlling. There is always exactly one.
_Avoid_: Selected instance, active instance

**Group**:
The set of instances that repeat the actions sent to the group master.
_Avoid_: Link, sync set

**Group master**:
The master when it is also in the group; actions on it fan out to the other members of the group.
_Avoid_: Leader, primary
