
// NOTE: Code below is grouped by feature: navigation, student forms, student editing, then vendor editing.
// DATABASE NOTE: Dev gonna use Java API, and that backend will connect to MySQL.
// Replace the DATABASE TODO load/save markers with requests to that API; do not connect this page directly to MySQL.



// SIDEBAR
    // Open Sidebar when clicking the logo
    const Sidebar = document.getElementById("Sidebar");
    const openSideTriggers = document.querySelectorAll(".openside");

    openSideTriggers.forEach(function(trigger) {
        trigger.addEventListener("click", function() {
            const isOpen = Sidebar.classList.toggle("active");
            trigger.setAttribute("aria-expanded", String(isOpen));
        });
    });


    /*Close Sidebar when clicking outside*/
    document.addEventListener("click", function(event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        if (!Sidebar.contains(event.target) && !event.target.closest(".openside")) {
            Sidebar.classList.remove("active");
            openSideTriggers.forEach(function(trigger) {
                trigger.setAttribute("aria-expanded", "false");
            });
        }
    });

    
    
    
    // STUDENT / VENDOR MODE AND ADD-FORM OPEN/CLOSE

    const AddStudents = document.getElementById("Buttonforstudents");
    const Background = document.getElementById("background");
    const Cancel = document.getElementById("Cancel");
    const editVendorContainer = document.getElementById("editvendorcontainer");


    // Students and Vendors toggle pill
    const Choice1 = document.getElementById("Choice1");
    const Choice2 = document.getElementById("Choice2");

    Choice1.addEventListener("click", function () {
        document.body.classList.remove("vendor-mode");
        AddStudents.textContent = "+ Add Students";
    });

    Choice2.addEventListener("click", function () {
        document.body.classList.add("vendor-mode");
        AddStudents.textContent = "+ Add Vendor";
    });


    // Opening and Closing the Addstudent or customer login 
    AddStudents.addEventListener("click", function(){
        if (document.body.classList.contains("vendor-mode")) {
            editVendorContainer.classList.add("on");
        } else {
            Background.classList.add("is-open");
        }
    });

    Cancel.addEventListener("click", function(){
        Background.classList.remove("is-open");
    });


    
    
    
    // ADD STUDENT FORM, STORAGE, AND PENDING COUNTER

    const customername = document.getElementById("customername");
    const customeremail = document.getElementById("customeremail");
    const customerpassword = document.getElementById("customerpassword");
    const customerid = document.getElementById("customerid");

    const savecustomer = document.getElementById("savecustomer");
    const innerApprovalContainer = document.getElementById("innerapprovalcontainer");
    const pendingCounter = document.getElementById("s1");
    const studentStorageKey = "iskoeats.savedStudents";

    function createStatusBadge(status) {
        const statusBadge = document.createElement("span");
        const statusClass = status.toLowerCase();
        statusBadge.classList.add(statusClass);
        statusBadge.textContent = status;

        const statusdot = document.createElement("span");
        statusdot.classList.add(statusClass + "-dot");
        statusBadge.prepend(statusdot);

        return statusBadge;
    }

    function createStudentRow(student, savedIndex) {
        const newcustomeruser = document.createElement("div");
        newcustomeruser.classList.add("customerinfo");
        if (savedIndex !== undefined) {
            newcustomeruser.dataset.savedStudentIndex = String(savedIndex);
        }

        const customernameinfo = document.createElement("span");
        customernameinfo.classList.add("Nameinfo");
        customernameinfo.textContent = student.name;

        const customeremailinfo = document.createElement("span");
        customeremailinfo.classList.add("Emailinfo");
        customeremailinfo.textContent = student.email;

        const customeridinfo = document.createElement("span");
        customeridinfo.classList.add("Idinfo");
        customeridinfo.textContent = student.id;

        const statusinfo = document.createElement("span");
        statusinfo.classList.add("statusinfo");
        statusinfo.appendChild(createStatusBadge(student.status || "Pending"));



        //this is the status container as a whole including those edit and delete
        const messageicon = document.createElement("i");
        messageicon.classList.add("fa-regular", "fa-paper-plane", "student-message");

        const editbutton = document.createElement("button");
        editbutton.type = "button";
        editbutton.classList.add("buttoncondition", "edit-student");
        editbutton.textContent = "Edit";

        // Create Delete button
        const deletebutton = document.createElement("button");
        deletebutton.type = "button";
        deletebutton.classList.add("buttoncondition", "delete-student");
        deletebutton.textContent = "Delete";

        newcustomeruser.append(
            customernameinfo,
            customeremailinfo,
            customeridinfo,
            statusinfo,
            messageicon,
            editbutton,
            deletebutton
        );

        return newcustomeruser;
    }


    // Count visible Pending badges; call after loading, adding, or editing students.
    function updatePendingCount() {
        const pendingBadges = innerApprovalContainer.querySelectorAll(
            "#statusinfo > #pending, .statusinfo > .pending"
        );
        let pendingCount = 0;

        pendingBadges.forEach(function(badge) {
            if (window.getComputedStyle(badge).display !== "none") {
                pendingCount += 1;
            }
        });

        pendingCounter.textContent = String(pendingCount);
    }


    // DATABASE TODO (load): replace this localStorage read with a GET request to your Java API.
    const savedStudents = JSON.parse(localStorage.getItem(studentStorageKey) || "[]");
    if (!Array.isArray(savedStudents)) {
        throw new TypeError("Saved student data must be an array.");
    }

    savedStudents.forEach(function(student, index) {
        if (
            !student ||
            typeof student.name !== "string" ||
            typeof student.email !== "string" ||
            typeof student.id !== "string" ||
            (student.status !== undefined &&
                ["Approved", "Pending", "Rejected"].indexOf(student.status) === -1)
        ) {
            throw new TypeError("A saved student record is invalid.");
        }

        innerApprovalContainer.appendChild(createStudentRow(student, index));
    });

    savecustomer.addEventListener("click", function(){

        const name = customername.value.trim();
        const email = customeremail.value.trim();
        const id = customerid.value.trim();


        if (!name || !email || !id) {
        alert("Please fill out all fields!");
        return;
    }

    const student = { name: name, email: email, id: id, status: "Pending" };
    // DATABASE TODO (save): send this object to your Java API; the Java backend should write to MySQL.
    // Add password handling on the backend, and never store a plain-text password in localStorage.
    const updatedStudents = savedStudents.concat(student);
    
    localStorage.setItem(studentStorageKey, JSON.stringify(updatedStudents));
    savedStudents.push(student);
    innerApprovalContainer.appendChild(createStudentRow(student, savedStudents.length - 1));
    updatePendingCount();


    customername.value = "";
    customeremail.value = "";
    customerpassword.value = "";
    customerid.value = "";

    Background.classList.remove("is-open");
    });

    



    
    
    
    // EDIT STUDENT FORM: OPEN, CANCEL, AND SAVE

    const Cancel2 = document.getElementById("Cancel2");
    const editStudentContainer = document.getElementById("editstudentcontainer");
    const studentStatus = editStudentContainer.querySelector("#editstatus");
    const editCustomerSave = editStudentContainer.querySelector("#saveeditcustomer"); // Save button for the saveeditcustomer handler.
    const studentStatusBadges = document.querySelectorAll("#approvalcontainer #statusinfo > span");
    let currentStudentStatus = studentStatus.value;


    // Shows the selected status badge for the customer.
    function showStudentStatus(status) {
        studentStatusBadges.forEach(function(statusBadge) {
            statusBadge.style.display = statusBadge.id === status.toLowerCase() ? "flex" : "none";
        });
    }

    showStudentStatus(currentStudentStatus);
    updatePendingCount();

    let editingStudentRow = null;



    // Edit the student info
    innerApprovalContainer.addEventListener("click", function(event){

        // this is for when we add new student the other buttons will be functional
        if (!(event.target instanceof Element)) {
            return;
        }

        const editButton = event.target.closest("#edit, .edit-student");
        if (!editButton) {
            return;
        }

        const studentinnercontainerinfo = editButton.closest("#customerinfo, .customerinfo");
        if (!studentinnercontainerinfo) {
            return;
        }

        editingStudentRow = studentinnercontainerinfo;

        // opening the edit button
        editStudentContainer.classList.add("open");

        // displaying the student information when we click the edit button
        editStudentContainer.querySelector("#editFullname").value =
            studentinnercontainerinfo.querySelector("#Nameinfo, .Nameinfo").textContent.trim();

        editStudentContainer.querySelector("#studentemailinfo").value =
            studentinnercontainerinfo.querySelector("#Emailinfo, .Emailinfo").textContent.trim();

        editStudentContainer.querySelector("#studentid").value =
            studentinnercontainerinfo.querySelector("#Idinfo, .Idinfo").textContent.trim();

        if (studentinnercontainerinfo.id === "customerinfo") {
            studentStatus.value = currentStudentStatus;
        } else {
            studentStatus.value =
                studentinnercontainerinfo.querySelector(".statusinfo > span").textContent.trim();
        }

    });

    Cancel2.addEventListener("click", function(){
        editStudentContainer.classList.remove("open");
        editingStudentRow = null;
    });

    Cancel2.addEventListener("click", function(){
        studentStatus.value = currentStudentStatus;
    });



    // Save the edited customer details and close the edit modal.
    editCustomerSave.addEventListener("click", function(){
        const name = editStudentContainer.querySelector("#editFullname").value.trim();
        const email = editStudentContainer.querySelector("#studentemailinfo").value.trim();
        const id = editStudentContainer.querySelector("#studentid").value.trim();

        if (!name || !email || !id) {
            alert("Please fill out all fields!");
            return;
        }

        if (!editingStudentRow) {
            alert("Select a student to edit first.");
            return;
        }

        const updatedStudent = {
            name: name,
            email: email,
            id: id,
            status: studentStatus.value
        };
        const savedIndex = editingStudentRow.dataset.savedStudentIndex;

        if (savedIndex !== undefined) {
            const index = Number(savedIndex);
            if (!Number.isInteger(index) || index < 0 || index >= savedStudents.length) {
                throw new RangeError("The saved student row no longer matches its stored record.");
            }

            const updatedStudents = savedStudents.slice();
            updatedStudents[index] = updatedStudent;
            localStorage.setItem(studentStorageKey, JSON.stringify(updatedStudents));
            savedStudents[index] = updatedStudent;
        }

        editingStudentRow.querySelector("#Nameinfo, .Nameinfo").textContent = name;
        editingStudentRow.querySelector("#Emailinfo, .Emailinfo").textContent = email;
        editingStudentRow.querySelector("#Idinfo, .Idinfo").textContent = id;

        if (editingStudentRow.id === "customerinfo") {
            currentStudentStatus = studentStatus.value;
            showStudentStatus(currentStudentStatus);
        } else {
            editingStudentRow.querySelector(".statusinfo").replaceChildren(
                createStatusBadge(studentStatus.value)
            );
        }

        updatePendingCount();
        editStudentContainer.classList.remove("open");
        editingStudentRow = null;
    });





    
    // EDIT VENDOR FORM
    const editVendorForm = editVendorContainer.querySelector("#innereditvendorcontainer");
    const edit2 = document.getElementById("edit2");
    const Cancel3 = editVendorForm.querySelector("#Cancel3");

    edit2.addEventListener("click", function(){
        editVendorContainer.classList.add("on");
    });

     Cancel3.addEventListener("click", function(){
        editVendorContainer.classList.remove("on");
    });
