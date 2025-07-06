const EventModel = require("../models/EventModel");
const ClientModel = require("../models/ClientModel");
const eventModel = require("../models/EventModel");
const dayjs = require("dayjs");
const deliverableModel = require("../models/DeliverableModel");
const userModel = require("../models/userSchema");
const { syncEventWithGoogleCalendar } = require("../utils/googleCalendarFns");
const { default: mongoose } = require("mongoose");
const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "capturetrack.mail@gmail.com",
    pass: "yyjm fjye aslu rjcj",
  },
});

const calendarRequestMaker = async (user, event) => {
  try {
    console.log(user.googleConnected);

    if (user.googleConnected) {
      const userData = await userModel.findById(user._id);
      const clientData = await ClientModel.findById(event.client);
      console.log(userData.googleToken);
      if (userData.googleToken) {
        await syncEventWithGoogleCalendar(
          userData.googleToken,
          event.eventDate,
          clientData.brideName + " weds " + clientData.groomName,
          {
            location: event.location,
            description: "Travel By -> " + event.travelBy,
          }
        )
          .then((response) => console.log(response))
          .catch((error) => console.error(error));
      } else {
        userData.googleConnected = false;
        await userData.save();
      }
    }
  } catch (error) {
    console.log(error);
  }
};

const AddEvent = async (req, res) => {
  try {
    const newEvent = new EventModel({
      ...req.body.data,
      eventDate: dayjs(req.body.data.eventDate).format("YYYY-MM-DD"),
    });
    const client = await ClientModel.findById(req.body.data.client);
    client.events.push(newEvent._id);
    await newEvent.save();
    client.dates = [
      ...client.dates,
      dayjs(new Date(newEvent.eventDate)).format("YYYY-MM-DD"),
    ];
    await client.save();
    const clientWithEvents = await ClientModel.findById(client._id).populate(
      "events"
    );
    let dateForDeliverales = null;
    clientWithEvents.events.forEach((event) => {
      if (event.isWedding) {
        dateForDeliverales = dayjs(event.eventDate).format("YYYY-MM-DD");
      }
    });
    if (dateForDeliverales == null) {
      dateForDeliverales = dayjs(clientWithEvents.events[0]?.eventDate).format(
        "YYYY-MM-DD"
      );
    }
    const clientDeliverales = await deliverableModel.find({
      client: client._id,
    });
    clientDeliverales.forEach(async (deliverable) => {
      deliverable.date = dateForDeliverales;
      await deliverableModel.findByIdAndUpdate(deliverable._id, deliverable);
    });
    res.status(200).json("Event Added SucccessFully");
  } catch (error) {
    console.log(error, "error");
  }
};

// const AssignTeam = async (req, res) => {
//   try {
//     const event = await EventModel.findById(req.body.data._id);
  

//     const photographersIds = req.body.data.choosenPhotographers?.map((user) => {
//       calendarRequestMaker(user, event);
//       return user._id;
//     });
//     const cinematographersIds = req.body.data.choosenCinematographers?.map(
//       (user) => {
//         calendarRequestMaker(user, event);
//         return user._id;
//       }
//     );
//     const droneFlyersIds = req.body.data.droneFlyers?.map((user) => {
//       calendarRequestMaker(user, event);
//       return user._id;
//     });
//     const sameDayPhotoMakersIds = req.body.data.sameDayPhotoMakers?.map(
//       (user) => {
//         calendarRequestMaker(user, event);
//         return user._id;
//       }
//     );
//     const sameDayVideoMakersIds = req.body.data.sameDayVideoMakers?.map(
//       (user) => {
//         calendarRequestMaker(user, event);
//         return user._id;
//       }
//     );
//     const assistantsIds = req.body.data.assistants?.map((user) => {
//       calendarRequestMaker(user, event);
//       return user._id;
//     });
//     const managerIds = req.body.data.manager?.map((user) => {
//       calendarRequestMaker(user, event);
//       return user._id;
//     });
//     const directorIds = req.body.data.shootDirectors?.map((user) => {
//       calendarRequestMaker(user, event);
//       return user._id;
//     });

//     console.log('assigning team');
    

//     event.choosenCinematographers = cinematographersIds;
//     event.choosenPhotographers = photographersIds;
//     event.droneFlyers = droneFlyersIds;
//     event.sameDayPhotoMakers = sameDayPhotoMakersIds;
//     event.sameDayVideoMakers = sameDayVideoMakersIds;
//     event.assistants = assistantsIds;
//     event.manager = managerIds;
//     event.shootDirectors = directorIds;

//     if (
//       event.shootDirectors.length &&
//       event.choosenPhotographers.length &&
//       event.choosenCinematographers.length &&
//       event.droneFlyers.length &&
//       event.manager.length &&
//       event.assistants.length &&
//       event.sameDayPhotoMakers.length &&
//       event.sameDayVideoMakers.length
//     ) {
//       event.allDataCompleted = true;
//     }

//     await event.save();
//     res.status(200).json("Event Assigned SucccessFully");
//   } catch (error) {
//     console.log(error, "error");
//   }
// };


const AssignTeam = async (req, res) => {
  try {
    const event = await EventModel.findById(req.body.data._id);
    
    // Store existing IDs as strings for comparison
    const existing = {
      photographers: event.choosenPhotographers?.map(id => id.toString()) || [],
      cinematographers: event.choosenCinematographers?.map(id => id.toString()) || [],
      droneFlyers: event.droneFlyers?.map(id => id.toString()) || [],
      sameDayPhotoMakers: event.sameDayPhotoMakers?.map(id => id.toString()) || [],
      sameDayVideoMakers: event.sameDayVideoMakers?.map(id => id.toString()) || [],
      assistants: event.assistants?.map(id => id.toString()) || [],
      managers: event.manager?.map(id => id.toString()) || [],
      directors: event.shootDirectors?.map(id => id.toString()) || []
    };

    // Process new IDs and trigger calendar requests
    const newIds = {
      photographers: req.body.data.choosenPhotographers?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      cinematographers: req.body.data.choosenCinematographers?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      droneFlyers: req.body.data.droneFlyers?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      sameDayPhotoMakers: req.body.data.sameDayPhotoMakers?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      sameDayVideoMakers: req.body.data.sameDayVideoMakers?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      assistants: req.body.data.assistants?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      managers: req.body.data.manager?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || [],
      directors: req.body.data.shootDirectors?.map((user) => {
        calendarRequestMaker(user, event);
        return user._id;
      }) || []
    };

    // Function to send email
    const sendEmail = async (user, role, action, event) => {
      const mailOptions = {
        to: user.email,
        subject: `${action === 'assigned' ? 'Assigned' : 'Unassigned'} from Event`,
        html: `
          <p>Hello ${user.firstName},</p>
          <p>You have been ${action} as ${role} for the event "${event.eventType}" scheduled on ${new Date(event.eventDate).toLocaleDateString()} at ${event.location}.</p>
          ${action === 'assigned' ? 
            '<p>Please prepare for your role and check your calendar for further details.</p>' : 
            '<p>You are no longer required for this event. Thank you for your understanding.</p>'
          }
          <p>Best regards,</p>
          <p>Capture Track Team</p>
        `
      };

      try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${user.email} for ${action} as ${role}`);
      } catch (error) {
        console.log(`Error sending email to ${user.email}:`, error);
      }
    };

    // Compare and send emails for each role
    const roles = [
      { name: 'Photographer', key: 'photographers', newIds: newIds.photographers, existingIds: existing.photographers },
      { name: 'Cinematographer', key: 'cinematographers', newIds: newIds.cinematographers, existingIds: existing.cinematographers },
      { name: 'Drone Flyer', key: 'droneFlyers', newIds: newIds.droneFlyers, existingIds: existing.droneFlyers },
      { name: 'Same Day Photo Maker', key: 'sameDayPhotoMakers', newIds: newIds.sameDayPhotoMakers, existingIds: existing.sameDayPhotoMakers },
      { name: 'Same Day Video Maker', key: 'sameDayVideoMakers', newIds: newIds.sameDayVideoMakers, existingIds: existing.sameDayVideoMakers },
      { name: 'Assistant', key: 'assistants', newIds: newIds.assistants, existingIds: existing.assistants },
      { name: 'Manager', key: 'managers', newIds: newIds.managers, existingIds: existing.managers },
      { name: 'Director', key: 'directors', newIds: newIds.directors, existingIds: existing.directors }
    ];

    for (const role of roles) {
      // Find added users
      const added = role.newIds.filter(id => !role.existingIds.includes(id));
      // Find removed users
      const removed = role.existingIds.filter(id => !role.newIds.includes(id));

      // Send emails to added users
      for (const userId of added) {
        const user = await userModel.findById(userId);
        if (user) await sendEmail(user, role.name, 'assigned', event);
      }

      // Send emails to removed users
      for (const userId of removed) {
        const user = await userModel.findById(userId);
        if (user) await sendEmail(user, role.name, 'unassigned', event);
      }
    }

    // Update event with new IDs (convert to ObjectId for MongoDB)
    event.choosenPhotographers = newIds.photographers.map(id => new mongoose.Types.ObjectId(id));
    event.choosenCinematographers = newIds.cinematographers.map(id => new mongoose.Types.ObjectId(id));
    event.droneFlyers = newIds.droneFlyers.map(id => new mongoose.Types.ObjectId(id));
    event.sameDayPhotoMakers = newIds.sameDayPhotoMakers.map(id => new mongoose.Types.ObjectId(id));
    event.sameDayVideoMakers = newIds.sameDayVideoMakers.map(id => new mongoose.Types.ObjectId(id));
    event.assistants = newIds.assistants.map(id => new mongoose.Types.ObjectId(id));
    event.manager = newIds.managers.map(id => new mongoose.Types.ObjectId(id));
    event.shootDirectors = newIds.directors.map(id => new mongoose.Types.ObjectId(id));

    // Check if all roles are filled
    event.allDataCompleted = (
      event.shootDirectors.length &&
      event.choosenPhotographers.length &&
      event.choosenCinematographers.length &&
      event.droneFlyers.length &&
      event.manager.length &&
      event.assistants.length &&
      event.sameDayPhotoMakers.length &&
      event.sameDayVideoMakers.length
    );

    await event.save();
    res.status(200).json("Event Assigned Successfully");
  } catch (error) {
    console.log("Error in AssignTeam:", error);
    res.status(500).json({ message: "Error assigning event" });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { _id, ...eventData } = req.body.data;
    const previousEvent = await EventModel.findById(req.body.data._id);
    const event = await EventModel.findByIdAndUpdate(
      req.body.data._id,
      {
        ...eventData,
        eventDate: dayjs(eventData.eventDate).format("YYYY-MM-DD"),
      },
      { new: true }
    );
    const client = await ClientModel.findById(previousEvent.client);
    const updatedDates = client.dates.filter(
      (date) =>
        dayjs(date).format("YYYY-MM-DD") !==
        dayjs(previousEvent.eventDate).format("YYYY-MM-DD")
    );
    client.dates = [
      ...updatedDates,
      dayjs(new Date(event.eventDate)).format("YYYY-MM-DD"),
    ];
    await client.save();
    const clientWithEvents = await ClientModel.findById(client._id).populate(
      "events"
    );
    let dateForDeliverales = null;
    clientWithEvents.events.forEach((event) => {
      if (event.isWedding) {
        dateForDeliverales = dayjs(event.eventDate).format("YYYY-MM-DD");
      }
    });
    if (dateForDeliverales == null) {
      dateForDeliverales = dayjs(clientWithEvents.events[0]?.eventDate).format(
        "YYYY-MM-DD"
      );
    }
    const clientDeliverales = await deliverableModel.find({
      client: client._id,
    });
    clientDeliverales.forEach(async (deliverable) => {
      deliverable.date = dateForDeliverales;
      await deliverableModel.findByIdAndUpdate(deliverable._id, deliverable);
    });

    res.status(200).json("Event Added SucccessFully");
  } catch (error) {
    console.log(error, "error");
  }
};

const getEvents = async (req, res) => {
  try {
    let obj = {};
    let { startDate, endDate, clientUserId } = req.body;

    if (req.body.clientId) {
      obj.client = req.body.clientId;
    } else {
      obj.eventDate = {
        $gte: startDate,
        $lte: endDate,
      };
    }
    obj.eventType = { $ne: "Pre-Wedding" };
    console.log(obj);
    
    let events;
    console.log('clientUserId', clientUserId);
    
    if (clientUserId) {
      events = await EventModel.find(obj)
        .populate({
          path: "client",
          match: { userID: clientUserId },
        })
        .populate(
          "choosenPhotographers choosenCinematographers droneFlyers manager assistants shootDirectors sameDayPhotoMakers sameDayVideoMakers"
        );

      // Filter out events where client was not matched (i.e., null after populate)
      events = events.filter((event) => event.client !== null);
    } else {
      events = await EventModel.find(obj).populate(
        "client choosenPhotographers choosenCinematographers droneFlyers manager assistants shootDirectors sameDayPhotoMakers sameDayVideoMakers"
      );
    }
    const hasMore = false;
    res.status(200).json({ hasMore, data: events });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllEvents = async (req, res) => {
  try {
    const { clientUserId } = req.query;

    let events;
    console.log('clientUserId', clientUserId);
    
    if (clientUserId) {
      events = await EventModel.find({})
        .populate({
          path: "client",
          match: { userID: clientUserId },
        })
        .populate(
          "choosenPhotographers choosenCinematographers droneFlyers manager assistants shootDirectors sameDayPhotoMakers sameDayVideoMakers"
        );

      // Filter out events where client was not matched (i.e., null after populate)
      events = events.filter((event) => event.client !== null);
    } else {
      events = await EventModel.find({}).populate(
        "client choosenPhotographers choosenCinematographers droneFlyers manager assistants shootDirectors sameDayPhotoMakers sameDayVideoMakers"
      );
    }
    // Step 1: Sort by eventDate
    events.sort((a, b) => {
      const dateA = new Date(a.eventDate);
      const dateB = new Date(b.eventDate);
      return dateA - dateB;
    });

    res.status(200).json(events);
  } catch (error) {
    console.log(error, "error");
  }
};

const DeleteEvent = async (req, res) => {
  try {
    const eventToDelete = await EventModel.findById(req.params.eventId);
    const client = await ClientModel.findById(eventToDelete.client);
    client.events = client.events.filter(
      (eventId) => !eventId.equals(eventToDelete._id)
    );
    await client.save();
    await eventModel.findByIdAndDelete(eventToDelete._id);
    res.status(200).json("Event Deleted SucccessFully");
  } catch (error) {
    console.log(error, "error");
  }
};

const changeDateString = async () => {
  const allEvents = await eventModel.find();
  allEvents.forEach(async (event) => {
    event.eventDate = dayjs(new Date(event.eventDate)).format("YYYY-MM-DD");
    await event.save();
  });
  console.log("changed");
};

module.exports = {
  AddEvent,
  DeleteEvent,
  updateEvent,
  getEvents,
  AssignTeam,
  getAllEvents,
  changeDateString,
};
