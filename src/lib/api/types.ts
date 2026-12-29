import type { components } from './schema';

type Schemas = components['schemas'];

export type User = Schemas['UserResponse'];
export type Wedding = Schemas['WeddingResponse'];
export type UpdateWeddingInput = Schemas['UpdateWeddingRequest'];
export type Board = Schemas['BoardResponse'];
export type Ticket = Schemas['TicketResponse'];
export type TicketStatus = Schemas['TicketStatus'];
export type Category = Schemas['CategoryResponse'];
export type CategoryColor = Schemas['CategoryColor'];
export type CreateTicketInput = Schemas['CreateTicketRequest'];
export type UpdateTicketInput = Schemas['UpdateTicketRequest'];
export type MoveTicketInput = Schemas['MoveTicketRequest'];
export type CreateCategoryInput = Schemas['CreateCategoryRequest'];
export type UpdateCategoryInput = Schemas['UpdateCategoryRequest'];
export type GuestGroup = Schemas['GuestGroupResponse'];
export type Guest = Schemas['GuestResponse'];
export type GuestStatus = Schemas['GuestStatus'];
export type CreateGuestGroupInput = Schemas['CreateGuestGroupRequest'];
export type UpdateGuestGroupInput = Schemas['UpdateGuestGroupRequest'];
export type Table = Schemas['TableResponse'];
export type CreateTableInput = Schemas['CreateTableRequest'];
export type UpdateTableInput = Schemas['UpdateTableRequest'];
export type SeatGuestsInput = Schemas['SeatGuestsRequest'];
export type AnswerForGuestsInput = Schemas['AnswerForGuestsRequest'];
