USE student_management_db;

INSERT INTO students (
  roll_number, first_name, last_name, email, phone, date_of_birth, gender,
  department, course, semester, gpa, enrollment_status, address,
  guardian_name, guardian_phone, enrolled_at
) VALUES
  ('CS2024001', 'Aarav', 'Sharma', 'aarav.sharma@campus.edu', '+91-9876543210', '2004-05-14', 'Male', 'Computer Science', 'B.Tech Computer Science', 6, 3.86, 'Active', '42 MG Road, Bengaluru, KA', 'Rajesh Sharma', '+91-9876501122', '2022-08-01'),
  ('CS2024002', 'Priya', 'Nair', 'priya.nair@campus.edu', '+91-9823456710', '2004-09-22', 'Female', 'Computer Science', 'B.Tech AI & Data Science', 6, 3.94, 'Active', '18 Marine Drive, Kochi, KL', 'Suresh Nair', '+91-9823409988', '2022-08-01'),
  ('EC2023015', 'Rohan', 'Verma', 'rohan.verma@campus.edu', '+91-9712345678', '2003-11-08', 'Male', 'Electronics', 'B.Tech ECE', 8, 3.52, 'Active', '110 Civil Lines, Jaipur, RJ', 'Anita Verma', '+91-9712304455', '2021-08-05'),
  ('ME2022042', 'Sneha', 'Kulkarni', 'sneha.kulkarni@campus.edu', '+91-9890123456', '2002-03-19', 'Female', 'Mechanical', 'B.Tech Mechanical Engineering', 8, 3.74, 'Graduated', '7 FC Road, Pune, MH', 'Prakash Kulkarni', '+91-9890102233', '2020-08-10'),
  ('IT2024009', 'Vikram', 'Patel', 'vikram.patel@campus.edu', '+91-9909876543', '2005-01-30', 'Male', 'Information Tech', 'B.Tech Information Technology', 4, 3.41, 'Active', '25 Navrangpura, Ahmedabad, GJ', 'Meena Patel', '+91-9909801122', '2023-08-01'),
  ('CS2025011', 'Ananya', 'Iyer', 'ananya.iyer@campus.edu', '+91-9840123456', '2006-07-12', 'Female', 'Computer Science', 'B.Tech Computer Science', 2, 3.91, 'Active', '9 Adyar Main Rd, Chennai, TN', 'Venkatesh Iyer', '+91-9840105566', '2024-08-01'),
  ('BA2023027', 'Kabir', 'Mehta', 'kabir.mehta@campus.edu', '+91-9811223344', '2003-04-25', 'Male', 'Business Admin', 'BBA Finance & Analytics', 6, 3.18, 'Inactive', '54 Connaught Place, New Delhi', 'Sanjay Mehta', '+91-9811209900', '2022-08-01'),
  ('CE2024018', 'Divya', 'Reddy', 'divya.reddy@campus.edu', '+91-9849012345', '2004-12-03', 'Female', 'Civil', 'B.Tech Civil Engineering', 4, 3.65, 'Active', '12 Banjara Hills, Hyderabad, TS', 'Ramesh Reddy', '+91-9849007788', '2023-08-01'),
  ('IT2022031', 'Arjun', 'Desai', 'arjun.desai@campus.edu', '+91-9765432109', '2002-08-17', 'Male', 'Information Tech', 'B.Tech Information Technology', 8, 2.75, 'Suspended', '88 Alkapuri, Vadodara, GJ', 'Kiran Desai', '+91-9765403322', '2020-08-10'),
  ('EC2025004', 'Meera', 'Joshi', 'meera.joshi@campus.edu', '+91-9822334455', '2005-10-09', 'Female', 'Electronics', 'B.Tech Embedded Systems', 2, 3.79, 'Active', '31 Shivaji Nagar, Nagpur, MH', 'Deepak Joshi', '+91-9822301199', '2024-08-01')
ON DUPLICATE KEY UPDATE
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  email = VALUES(email);
