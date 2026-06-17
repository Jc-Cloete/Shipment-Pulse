import { mutation, query } from "./_generated/server.js";
import {
  acknowledgeShipmentException,
  addInternalShipmentNote,
  adjustShipmentEtaAndCustomerStatus,
  archiveOrCancelShipment,
  assignShipmentDriver,
  completeShipmentCheckpoint,
  createShipmentForCustomer,
  getAdminShipmentDetail,
  getCustomerShipmentDetail,
  getDriverShipmentDetail,
  listAdminOperations,
  listCustomerShipments,
  listDriverTodayShipments,
  reportShipmentException,
  resolveShipmentException,
  submitShipmentProofOfDelivery,
  updateShipmentMetadata,
} from "./model/shipments.js";
import { requireCurrentUser } from "./model/users.js";
import {
  addInternalNoteArgsValidator,
  adjustEtaAndCustomerStatusArgsValidator,
  assignShipmentDriverArgsValidator,
  completeShipmentCheckpointArgsValidator,
  createShipmentArgsValidator,
  exceptionActionArgsValidator,
  reportShipmentExceptionArgsValidator,
  resolveShipmentExceptionArgsValidator,
  shipmentIdArgsValidator,
  shipmentPaginationArgsValidator,
  submitProofOfDeliveryArgsValidator,
  updateShipmentMetadataArgsValidator,
} from "./validators/shipments.js";

export const customerList = query({
  args: shipmentPaginationArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await listCustomerShipments(ctx, user._id, args);
  },
});

export const customerGet = query({
  args: shipmentIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await getCustomerShipmentDetail(ctx, user._id, args.shipmentId);
  },
});

export const adminOperations = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    return await listAdminOperations(ctx, user._id);
  },
});

export const adminGet = query({
  args: shipmentIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await getAdminShipmentDetail(ctx, user._id, args.shipmentId);
  },
});

export const driverToday = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const shipments = await listDriverTodayShipments(ctx, user._id);
    return { shipments };
  },
});

export const driverGet = query({
  args: shipmentIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await getDriverShipmentDetail(ctx, user._id, args.shipmentId);
  },
});

export const create = mutation({
  args: createShipmentArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await createShipmentForCustomer(ctx, user._id, args);
  },
});

export const archiveOrCancel = mutation({
  args: shipmentIdArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await archiveOrCancelShipment(ctx, user._id, args.shipmentId);
  },
});

export const updateMetadata = mutation({
  args: updateShipmentMetadataArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await updateShipmentMetadata(ctx, user._id, args.shipmentId, args);
  },
});

export const assignDriver = mutation({
  args: assignShipmentDriverArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await assignShipmentDriver(ctx, user._id, args);
  },
});

export const completeCheckpoint = mutation({
  args: completeShipmentCheckpointArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await completeShipmentCheckpoint(ctx, user._id, args);
  },
});

export const reportException = mutation({
  args: reportShipmentExceptionArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await reportShipmentException(ctx, user._id, args);
  },
});

export const acknowledgeException = mutation({
  args: exceptionActionArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await acknowledgeShipmentException(ctx, user._id, args);
  },
});

export const resolveException = mutation({
  args: resolveShipmentExceptionArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await resolveShipmentException(ctx, user._id, args);
  },
});

export const addInternalNote = mutation({
  args: addInternalNoteArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await addInternalShipmentNote(ctx, user._id, args);
  },
});

export const adjustEtaAndCustomerStatus = mutation({
  args: adjustEtaAndCustomerStatusArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await adjustShipmentEtaAndCustomerStatus(ctx, user._id, args);
  },
});

export const submitProofOfDelivery = mutation({
  args: submitProofOfDeliveryArgsValidator,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await submitShipmentProofOfDelivery(ctx, user._id, args);
  },
});
